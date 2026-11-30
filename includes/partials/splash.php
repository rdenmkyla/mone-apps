<?php /** @var array $app */ ?>
  <!-- Splash screen (maskotnya diisi oleh assets/js/main.js) -->
  <div id="splash" role="presentation">
    <div id="spm"></div>

    <!-- Logo tulisan MONE -->
    <svg class="wm" viewBox="0 0 362 140" role="img" aria-label="<?= e($app['name']) ?>">
      <path class="l" pathLength="1" style="--d:.15s" d="M10 118V48L48 100L86 48V118"/>
      <circle class="l" pathLength="1" style="--d:.4s" cx="140" cy="83" r="35"/>
      <path class="l" pathLength="1" style="--d:.65s" d="M206 118V48L264 118V48"/>
      <path class="l" pathLength="1" style="--d:.9s" d="M350 48H296V118H350M296 83H342"/>
      <!-- tunas di atas huruf O -->
      <g class="cap">
        <path d="M140 40V22" fill="none" stroke="#2B2200" stroke-width="5" stroke-linecap="round"/>
        <path d="M140 27Q156 8 177 15Q168 35 140 27Z" fill="#5EEAA8" stroke="#2B2200" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M140 31Q126 14 107 21Q113 39 140 31Z" fill="#5EEAA8" stroke="#2B2200" stroke-width="4.5" stroke-linejoin="round"/>
      </g>
    </svg>

    <p class="stg"><b>M</b>anage <b>O</b>ur <b>N</b>eeds <b>E</b>asily</p>
  </div>
