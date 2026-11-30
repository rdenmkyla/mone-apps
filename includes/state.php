<?php
/**
 * MONE - Baca & simpan data satu pengguna (transaksi, limit, anggaran)
 *
 * Bentuk datanya sama dengan yang dipakai JavaScript (assets/js/core/storage.js):
 *   tx      : [{ id, t: "in"|"out", a: jumlah, c: nama kategori, n: nama transaksi, d: "YYYY-MM-DD" }]
 *   limit   : { amt, start, end } atau null
 *   budgets : { "Makan": 100000, ... }
 */

declare(strict_types=1);

const MONE_MAX_AMOUNT = 999999999999;

// ---------------------------------------------------------------- baca

function state_load(PDO $pdo, int $uid): array
{
    $st = $pdo->prepare(
        'SELECT t.id_transaction AS id, c.jenis, t.nominal AS a, c.nama_kategori AS c,
                t.nama_transaksi AS n, t.tanggal AS d
           FROM transactions t
           JOIN categories c ON c.id_category = t.id_category
          WHERE t.id_user = ?
          ORDER BY t.tanggal DESC, t.id_transaction DESC'
    );
    $st->execute([$uid]);

    $tx = [];
    foreach ($st->fetchAll() as $r) {
        $tx[] = [
            'id' => (int) $r['id'],
            't'  => $r['jenis'] === 'masuk' ? 'in' : 'out',
            'a'  => (int) $r['a'],
            'c'  => (string) $r['c'],
            'n'  => $r['n'] === null ? '' : (string) $r['n'],
            'd'  => (string) $r['d'],
        ];
    }

    $st = $pdo->prepare('SELECT nominal_limit, tanggal_mulai, tanggal_selesai FROM spending_limits WHERE id_user = ?');
    $st->execute([$uid]);
    $row   = $st->fetch();
    $limit = $row ? [
        'amt'   => (int) $row['nominal_limit'],
        'start' => (string) $row['tanggal_mulai'],
        'end'   => (string) $row['tanggal_selesai'],
    ] : null;

    $st = $pdo->prepare(
        'SELECT c.nama_kategori, b.batas_nominal
           FROM budgets b JOIN categories c ON c.id_category = b.id_category
          WHERE b.id_user = ?'
    );
    $st->execute([$uid]);
    $budgets = [];
    foreach ($st->fetchAll() as $r) {
        $budgets[(string) $r['nama_kategori']] = (int) $r['batas_nominal'];
    }

    return ['tx' => $tx, 'limit' => $limit, 'budgets' => (object) $budgets];
}

// ---------------------------------------------------------------- validasi

function state_clean_amount($v): int
{
    $ok = is_int($v) || (is_float($v) && floor($v) === $v) || (is_string($v) && ctype_digit($v));
    if (!$ok) {
        throw new InvalidArgumentException('Nominal tidak valid.');
    }
    $n = (int) $v;
    if ($n < 1 || $n > MONE_MAX_AMOUNT) {
        throw new InvalidArgumentException('Nominal harus antara 1 dan ' . MONE_MAX_AMOUNT . '.');
    }
    return $n;
}

function state_clean_date($v): string
{
    if (!is_string($v) || !preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $v, $m)) {
        throw new InvalidArgumentException('Tanggal tidak valid.');
    }
    $y = (int) $m[1];
    if ($y < 1900 || $y > 2999 || !checkdate((int) $m[2], (int) $m[3], $y)) {
        throw new InvalidArgumentException('Tanggal tidak valid.');
    }
    return $v;
}

function state_clean_text($v, int $max): string
{
    $v = is_string($v) ? trim($v) : '';
    return function_exists('mb_substr') ? mb_substr($v, 0, $max, 'UTF-8') : substr($v, 0, $max);
}

// ---------------------------------------------------------------- simpan

/**
 * Samakan data di database dengan data dari browser (satu transaksi database: berhasil semua atau tidak sama sekali).
 * Transaksi yang id-nya sudah ada di database -> diubah kalau berbeda.
 * Transaksi dengan id baru (id sementara dari browser) -> ditambahkan, id aslinya dikembalikan di 'ids'.
 * Transaksi yang tidak dikirim lagi oleh browser -> dihapus.
 */
function state_save(PDO $pdo, int $uid, array $in): array
{
    // ---- kategori: "keluar|Makan" => id_category
    $catId = [];
    foreach ($pdo->query('SELECT id_category, nama_kategori, jenis FROM categories')->fetchAll() as $r) {
        $catId[$r['jenis'] . '|' . $r['nama_kategori']] = (int) $r['id_category'];
    }
    $lookup = function (string $jenis, string $name) use ($catId): int {
        if (isset($catId[$jenis . '|' . $name])) {
            return $catId[$jenis . '|' . $name];
        }
        if (isset($catId[$jenis . '|Lainnya'])) {   // kategori tidak dikenal -> "Lainnya"
            return $catId[$jenis . '|Lainnya'];
        }
        throw new InvalidArgumentException('Kategori belum ada di database. Import ulang database/mone.sql.');
    };

    // ---- validasi transaksi
    $txIn = $in['tx'] ?? [];
    if (!is_array($txIn) || count($txIn) > 20000) {
        throw new InvalidArgumentException('Data transaksi tidak valid.');
    }
    $rows = [];
    foreach ($txIn as $x) {
        if (!is_array($x)) {
            throw new InvalidArgumentException('Data transaksi tidak valid.');
        }
        $t = $x['t'] ?? '';
        if ($t !== 'in' && $t !== 'out') {
            throw new InvalidArgumentException('Jenis transaksi tidak valid.');
        }
        $name   = state_clean_text($x['c'] ?? '', 50);
        $rows[] = [
            'client_id' => (isset($x['id']) && is_numeric($x['id'])) ? (int) $x['id'] : 0,
            'cid'       => $lookup($t === 'in' ? 'masuk' : 'keluar', $name),
            'a'         => state_clean_amount($x['a'] ?? null),
            'n'         => state_clean_text($x['n'] ?? '', 60),
            'd'         => state_clean_date($x['d'] ?? null),
        ];
    }

    // ---- validasi limit
    $limit = $in['limit'] ?? null;
    if ($limit !== null) {
        if (!is_array($limit)) {
            throw new InvalidArgumentException('Data limit tidak valid.');
        }
        $limit = [
            'amt'   => state_clean_amount($limit['amt'] ?? null),
            'start' => state_clean_date($limit['start'] ?? null),
            'end'   => state_clean_date($limit['end'] ?? null),
        ];
        if ($limit['end'] < $limit['start']) {
            throw new InvalidArgumentException('Tanggal akhir limit harus setelah tanggal mulai.');
        }
    }

    // ---- validasi anggaran (hanya kategori "keluar"; yang tidak dikenal dilewati)
    $budgetIn = $in['budgets'] ?? [];
    if (!is_array($budgetIn)) {
        throw new InvalidArgumentException('Data anggaran tidak valid.');
    }
    $budgets = [];
    foreach ($budgetIn as $name => $amount) {
        $id = $catId['keluar|' . (string) $name] ?? null;
        if ($id === null || !is_numeric($amount) || (int) $amount < 1) {
            continue;
        }
        $budgets[$id] = min(MONE_MAX_AMOUNT, (int) $amount);
    }

    // ---- tulis ke database
    $ids = [];
    $pdo->beginTransaction();
    try {
        $st = $pdo->prepare('SELECT id_transaction, id_category, nominal, nama_transaksi, tanggal FROM transactions WHERE id_user = ?');
        $st->execute([$uid]);
        $existing = [];
        foreach ($st->fetchAll() as $r) {
            $existing[(int) $r['id_transaction']] = $r;
        }

        $insert = $pdo->prepare('INSERT INTO transactions (id_user, id_category, nominal, nama_transaksi, tanggal) VALUES (?, ?, ?, ?, ?)');
        $update = $pdo->prepare('UPDATE transactions SET id_category = ?, nominal = ?, nama_transaksi = ?, tanggal = ? WHERE id_transaction = ? AND id_user = ?');

        $kept = [];
        foreach ($rows as $r) {
            $name = $r['n'] === '' ? null : $r['n'];
            $cid  = $r['client_id'];

            if ($cid > 0 && isset($existing[$cid]) && !isset($kept[$cid])) {
                $kept[$cid] = true;
                $e = $existing[$cid];
                $same = (int) $e['id_category'] === $r['cid']
                    && (int) $e['nominal'] === $r['a']
                    && (string) ($e['nama_transaksi'] ?? '') === $r['n']
                    && (string) $e['tanggal'] === $r['d'];
                if (!$same) {
                    $update->execute([$r['cid'], $r['a'], $name, $r['d'], $cid, $uid]);
                }
            } else {
                $insert->execute([$uid, $r['cid'], $r['a'], $name, $r['d']]);
                $newId        = (int) $pdo->lastInsertId();
                $kept[$newId] = true;
                if ($cid > 0) {
                    $ids[(string) $cid] = $newId;
                }
            }
        }

        // hapus transaksi yang sudah tidak ada di browser
        $toDelete = [];
        foreach (array_keys($existing) as $id) {
            if (!isset($kept[$id])) {
                $toDelete[] = $id;
            }
        }
        foreach (array_chunk($toDelete, 500) as $chunk) {
            $marks = implode(',', array_fill(0, count($chunk), '?'));
            $pdo->prepare('DELETE FROM transactions WHERE id_user = ? AND id_transaction IN (' . $marks . ')')
                ->execute(array_merge([$uid], $chunk));
        }

        // limit
        $pdo->prepare('DELETE FROM spending_limits WHERE id_user = ?')->execute([$uid]);
        if ($limit !== null) {
            $pdo->prepare('INSERT INTO spending_limits (id_user, nominal_limit, tanggal_mulai, tanggal_selesai) VALUES (?, ?, ?, ?)')
                ->execute([$uid, $limit['amt'], $limit['start'], $limit['end']]);
        }

        // anggaran
        $pdo->prepare('DELETE FROM budgets WHERE id_user = ?')->execute([$uid]);
        $ins = $pdo->prepare('INSERT INTO budgets (id_user, id_category, batas_nominal) VALUES (?, ?, ?)');
        foreach ($budgets as $categoryId => $amount) {
            $ins->execute([$uid, $categoryId, $amount]);
        }

        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }

    return ['ok' => true, 'ids' => (object) $ids];
}
