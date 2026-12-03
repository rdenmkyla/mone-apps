<div class="cover">
  <div class="cover-kicker">PROJECT REPORT</div>
  <h1 class="cover-title">Collaborative Development of MONE<br>(Manage Our Needs Easily) with GitHub and Docker</h1>
  <div class="cover-group">Group 9</div>
  <table class="cover-table">
    <tr><td class="label">Names</td><td class="value">: Raden Mikayla Atthariq Elfathir &ndash; [NIM]<br>: Emyr Figo Muzayyak &ndash; [NIM]</td></tr>
    <tr><td class="label">Class</td><td class="value">: 3FSD2</td></tr>
  </table>
  <div class="cover-footer">
    <strong>CEP CCIT</strong><br>
    FAKULTAS TEKNIK UNIVERSITAS INDONESIA<br>
    2026
  </div>
</div>

<div class="pagebreak"></div>

<div class="titlepage">
  <div class="tp-kicker">PROJECT ON</div>
  <h1>Collaborative Development of MONE<br>(Manage Our Needs Easily) with GitHub and Docker</h1>
  <div class="tp-sub">Developed by</div>
  <ol class="tp-list">
    <li>Raden Mikayla Atthariq Elfathir</li>
    <li>Emyr Figo Muzayyak</li>
  </ol>
</div>

<div class="pagebreak"></div>

<h2 class="plain">Project Information</h2>

<table class="info-table">
  <tr><td>Batch Code</td><td>: 3FSD2</td></tr>
  <tr><td>Start Date</td><td>: 30 November 2026</td></tr>
  <tr><td>End Date</td><td>: 3 December 2026</td></tr>
  <tr><td>Name of Faculty</td><td>: Mrs. Susi Maulidiah, ST, M.Kom</td></tr>
  <tr><td>Names of Developer</td><td>:<br>1. Raden Mikayla Atthariq Elfathir<br>2. Emyr Figo Muzayyak</td></tr>
  <tr><td>Date of Submission</td><td>: 3 December 2026</td></tr>
</table>

<div class="pagebreak"></div>

<h2 class="center">ACKNOWLEDGEMENT</h2>

<p>Praise and gratitude we offer to God Almighty, who has bestowed His grace and guidance, enabling the authors to complete this project entitled <em>&ldquo;Collaborative Development of MONE (Manage Our Needs Easily) with GitHub and Docker.&rdquo;</em> This project report is based on the design work carried out by our group. The purpose of this report is to fulfill a course assignment and to document the MONE web application.</p>

<p>This project report was successfully compiled thanks to the assistance of various parties who provided continuous guidance and support. Therefore, the authors would like to express their deepest gratitude to:</p>

<ol>
  <li>God Almighty, who has given so many favors so that the authors could complete this report smoothly.</li>
  <li>Mrs. Susi Maulidiah, ST, M.Kom as the lecturer who teaches theoretical knowledge and supervises this project in class 3FSD2 this semester.</li>
  <li>Our parents, who always provide encouragement and support, both material and non-material.</li>
</ol>

<div class="pagebreak"></div>

<h2>BACKGROUND</h2>

<p>In the contemporary digital landscape, personal financial management has shifted from manual bookkeeping to dedicated digital platforms. Applications such as Money Lover, Spendee, and the built-in finance features of mobile banking have made it easier for people to record income and expenses, monitor spending habits, and plan budgets. These services show how a simple daily activity&mdash;writing down what we spend&mdash;can be transformed into a structured, data-driven habit when it is supported by reliable web and mobile infrastructure.</p>

<p>This phenomenon is the main inspiration for <strong>MONE (Manage Our Needs Easily)</strong>. MONE is a web-based money tracker that helps users record incoming and outgoing money, group transactions by category, set budgets and spending limits, and review their financial history. Behind its simple interface, MONE is designed as a modern PHP and MySQL application that can be accessed from a phone, tablet, or desktop browser.</p>

<p>However, in a collaborative development environment, building such an application presents challenges beyond coding&mdash;especially in keeping development, testing, and deployment environments consistent. Therefore, this project is also used as a practical exercise in <strong>DevOps</strong>: the application is containerized with <strong>Docker</strong>, versioned with <strong>Git and GitHub</strong>, and delivered through a <strong>Continuous Integration/Continuous Deployment (CI/CD)</strong> pipeline using <strong>GitHub Actions</strong> and a <strong>self-hosted runner</strong>. The goal is to simulate a professional development lifecycle so that the application is not only functional but also portable, reproducible, and easy to maintain.</p>

<div class="pagebreak"></div>

<h2>SYSTEM ANALYSIS</h2>

<p><strong>System Summary.</strong> MONE is a web-based personal finance platform that supports two roles: <strong>User</strong> and <strong>Administrator</strong>. A user can register, verify an email address with a one-time password (OTP), log in, record income and expenses, manage categories, set budgets and spending limits, and view transaction history. An administrator can open a dedicated user-management page to see summary statistics and the list of registered users.</p>

<p>Within the framework of this DevOps implementation, the system architecture has been modernized using a containerization approach with Docker. The application is no longer run conventionally on a local web server, but is wrapped in isolated services: a <strong>web container</strong> running PHP 8.2 on Apache, a <strong>database container</strong> running MySQL 8.0, and a <strong>phpMyAdmin container</strong> for visual database management. All services are orchestrated by Docker Compose on a single project network.</p>

<p>The development cycle is strengthened with a CI/CD pipeline using GitHub Actions and a self-hosted runner. Every push to the <code>main</code> branch triggers an automated workflow that checks the PHP syntax, builds the Docker image, redeploys the containers, and validates the application through a health endpoint that also checks the database connection.</p>

<p>The high-level architecture of the deployed system is illustrated in Figure&nbsp;1.</p>

{{FIG|1|images/fig01-architecture.png|Figure 1. High-level architecture of MONE in Docker.|Diagram: browser &rarr; web container (Apache + PHP) &rarr; db container (MySQL), phpMyAdmin, and GitHub Actions &rarr; self-hosted runner &rarr; docker compose.}}

<div class="pagebreak"></div>

<h2>TECHNOLOGY USED</h2>

<p>To support the development and implementation of DevOps practices in this project, several key technologies and tools were utilized. These tools facilitate version control, environment consistency, and automated deployment. The tools and technologies consist of:</p>

<h3>A. Git</h3>
<p>Git is a distributed version control system used to track changes in source code during software development. In this project, Git allows the team to record every update, revert to previous versions if necessary, and manage branches to isolate new features or fixes before merging them into the main codebase.</p>

<h3>B. Git Bash</h3>
<p>Git Bash is an application for Microsoft Windows environments that provides an emulation layer for a Git command-line experience. It is used as the primary terminal interface to execute Git commands (push, pull, commit) and to navigate the project directory using standard Unix commands.</p>

<h3>C. GitHub</h3>
<p>GitHub is a cloud-based platform for hosting Git repositories. Beyond storing code, it serves as the central hub for collaboration through Pull Requests and code reviews. Crucially for this project, GitHub Actions is utilized to automate the CI/CD pipeline, ensuring that code changes are automatically tested and deployed to the server.</p>

<h3>D. Docker</h3>
<p>Docker is a platform for developing, shipping, and running applications inside containers. By containerizing MONE, Docker ensures that the application&mdash;along with its dependencies such as PHP extensions, Apache, and Composer packages&mdash;runs consistently across different environments. Docker Compose defines the web, database, and phpMyAdmin services as one reproducible stack.</p>

<h3>E. Ubuntu (WSL)</h3>
<p>Ubuntu, running via the Windows Subsystem for Linux (WSL), acts as the host operating system for the Docker environment on the development machine. It provides a native Linux kernel interface required to run Linux-based containers and to execute shell scripts for the self-hosted runner efficiently.</p>

<h3>F. Apache</h3>
<p>Apache HTTP Server is the web server used inside the web container to serve the PHP application. The official <code>php:8.2-apache</code> image is used as the base, with the <code>rewrite</code> module enabled so that the application can handle clean URLs and static assets properly. Apache acts as the entry point for users accessing the MONE interface on port 8081.</p>

<h3>G. MySQL</h3>
<p>MySQL 8.0 is the relational database management system used to store users, categories, transactions, budgets, and spending limits. The database runs in its own container and persists its data in a named Docker volume, so the data survives container restarts.</p>

<h3>H. phpMyAdmin</h3>
<p>phpMyAdmin is a browser-based database administration tool. In this project it runs as a separate container and connects to the MySQL service, allowing the team to inspect tables, run queries, and verify that the schema has been loaded correctly without using the command line.</p>

<h3>I. Microsoft Visual Studio Code</h3>
<p>Visual Studio Code is the source code editor used for writing and debugging the application logic (PHP, HTML, CSS, and JavaScript) as well as the infrastructure configuration files (YAML and Dockerfile). Its integrated terminal and Docker extensions streamline the workflow, allowing developers to manage containers and code from a single interface.</p>

<div class="pagebreak"></div>

<h2>DEVOPS IMPLEMENTATION</h2>

<p>This section explains the implementation of the CI/CD workflow and version management applied in the development of the MONE application. The process includes code submission (<code>git push</code>), synchronization between developers (<code>git pull</code>/<code>merge</code>), and automatic deployment using Docker in a self-hosted environment.</p>

<h3>1. Push to Repository</h3>

<p>The first step in the DevOps cycle begins in the developer&rsquo;s local environment. The figure below shows an example of submitting code updates to the repository. The <code>git add .</code> command is used to include all file changes in the staging area, followed by <code>git commit -m "..."</code> to save a snapshot of the changes with a descriptive message. Finally, <code>git push origin main</code> uploads the source code to the main branch on GitHub.</p>

{{FIG|2|images/fig02-push.png|Figure 2. Staging, committing, and pushing source code to GitHub.|Screenshot of Git Bash showing <code>git add .</code>, <code>git commit -m "..."</code>, and <code>git push origin main</code> with their output.}}

<h3>2. Push Results in the Repository</h3>

<p>After a successful push, the source code is updated in real time in the GitHub repository. As shown in the figure, the project directory structure is stored centrally, ensuring that all team members (collaborators) have access to the latest version of the application&mdash;the <em>single source of truth</em>. The repository stores not only the PHP and JavaScript application code, but also infrastructure configuration files such as the <code>Dockerfile</code>, <code>docker-compose.yml</code>, and the GitHub Actions workflow, which are crucial for the automated deployment process. At the time of writing, the repository contains 19 commits and two contributors.</p>

{{FIG|3|images/fig02-repo.png|Figure 3. Repository structure after a successful push.|Screenshot of the GitHub repository page showing the folder list, the <code>main</code> branch, and the commit history.}}

<h3>3. Collaboration and Branch Management (Pulling &amp; Merging)</h3>

<p>In collaborative development, synchronization between branches is very important to avoid code conflicts. The figure below demonstrates a workflow simulation when an update occurs on a feature branch. The developer checks out the main branch, performs <code>git pull</code> to retrieve the latest changes from the remote repository, and performs <code>git merge</code> to merge features or fixes from the feature branch into <code>main</code>. This step ensures that code integrity is maintained before the application is redeployed.</p>

{{FIG|4|images/fig03-merge.png|Figure 4. Pulling and merging a feature branch into main.|Screenshot of the terminal showing <code>git checkout main</code>, <code>git pull</code>, and <code>git merge fitur-baru</code> with their output.}}

<p>Complementing the terminal workflow, the figure below illustrates the branch-management interface on GitHub. This dashboard is the central hub for collaboration, providing a visual history of merged branches and Pull Requests. As seen in the activity list (for example, <em>&ldquo;tambah total pengeluaran&rdquo;</em> and <em>&ldquo;tutorial&rdquo;</em>), every contribution is tracked systematically. This mechanism ensures transparency among developers, allowing the team to monitor which features or fixes have been integrated into <code>main</code> and to verify that the synchronization process demonstrated in the previous step has been successfully recorded in the remote repository.</p>

{{FIG|5|images/fig04-branches.png|Figure 5. Branch and Pull Request history on GitHub.|Screenshot of the GitHub Branches page showing the main branch and the merged feature branch with pull request #2.}}

<h3>4. Web Application Deployment</h3>

<p>The end result of the DevOps implementation is a live application. The figure below shows the login page of MONE, which was successfully deployed using Docker containers. The Apache web server inside the <code>web</code> container is configured to serve the application on the specified port&mdash;in this case, <code>localhost:8081</code>. The successful display of this interface validates that the entire pipeline, from source code to image build to container run, has executed without errors at the application level.</p>

{{FIG|6|images/fig05-login.png|Figure 6. The deployed MONE login page.|Screenshot of the MONE login page at http://localhost:8081/login.php.}}

<h3>5. Database Container Configuration</h3>

<p>MONE is supported by a MySQL database service that also runs in the Docker environment. The figure below shows the phpMyAdmin interface used for visual database management. The existence of this dashboard proves that the database service and the phpMyAdmin service in <code>docker-compose.yml</code> have successfully communicated with each other, and that the database schema has been loaded. The schema contains the tables <code>users</code>, <code>categories</code>, <code>transactions</code>, <code>budgets</code>, and <code>spending_limits</code>.</p>

{{FIG|7|images/fig06-phpmyadmin.png|Figure 7. Database schema managed through phpMyAdmin.|Screenshot of phpMyAdmin at http://localhost:8082 showing the <code>mone</code> database and its tables.}}

<h3>6. CI/CD Infrastructure: Self-Hosted Runners</h3>

<p>To run the automation process, this project uses a self-hosted runner. Unlike GitHub&rsquo;s built-in runners, a self-hosted runner allows workflows to be executed directly on the team&rsquo;s local machine. The figure below shows the status of the registered runner, <code>laptop-mone</code>, in an <em>Idle</em> state and ready to accept jobs. Using a self-hosted runner allows the application to be built and deployed directly in the developer&rsquo;s local environment automatically whenever there are code changes in the repository.</p>

{{FIG|8|images/fig07-runners.png|Figure 8. Self-hosted runner in idle state.|Screenshot of GitHub &rarr; Settings &rarr; Actions &rarr; Runners showing <code>laptop-mone</code> with status Idle.}}

<h3>7. Workflow Execution and Validation</h3>

<p>Following the runner setup, the figure below demonstrates the GitHub Actions workflow execution history. This dashboard serves as the operational log, recording every automated pipeline triggered by code pushes. The workflow, named <strong>MoneApps CI/CD</strong>, contains two jobs: <code>build-and-test</code> (checkout, Docker check, PHP lint, and image build) and <code>deploy</code> (start the containers with retries, wait for <code>health.php</code>, and report the deployment status). As indicated by the <em>Success</em> status (green checkmarks), the system successfully coordinated with the self-hosted runner to pull the latest code, rebuild the Docker containers, and redeploy the application. The health check also verifies the database connection, so a deployment is only considered successful when the application and database are both healthy.</p>

{{FIG|9|images/fig08-actions.png|Figure 9. Successful CI/CD workflow executions.|Screenshot of the GitHub Actions page showing the MoneApps CI/CD runs with green checkmarks.}}

<div class="pagebreak"></div>

<h2>ACTIVITY LIST</h2>

<table class="activity-table">
  <thead>
    <tr><th>No.</th><th>Activity</th><th>Start Date</th><th>End Date</th><th>Person(s) Involved</th></tr>
  </thead>
  <tbody>
    <tr><td>1.</td><td>Creating repository, first commit and push</td><td>30 Nov 2026</td><td>30 Nov 2026</td><td>Raden</td></tr>
    <tr><td>2.</td><td>Adding collaborator</td><td>30 Nov 2026</td><td>30 Nov 2026</td><td>Raden &amp; emyyrm</td></tr>
    <tr><td>3.</td><td>Containerizing the application with Docker and Docker Compose</td><td>30 Nov 2026</td><td>30 Nov 2026</td><td>Raden</td></tr>
    <tr><td>4.</td><td>Creating and pushing the GitHub Actions workflow</td><td>30 Nov 2026</td><td>30 Nov 2026</td><td>Raden</td></tr>
    <tr><td>5.</td><td>Performing pull and merge of feature branches</td><td>2 Dec 2026</td><td>2 Dec 2026</td><td>Raden &amp; emyyrm</td></tr>
    <tr><td>6.</td><td>Adding features: total expenses and tutorial page</td><td>2 Dec 2026</td><td>2 Dec 2026</td><td>emyyrm</td></tr>
    <tr><td>7.</td><td>Creating the self-hosted runner <code>laptop-mone</code></td><td>2 Dec 2026</td><td>2 Dec 2026</td><td>Raden</td></tr>
    <tr><td>8.</td><td>Deploying website and database via GitHub Actions</td><td>2 Dec 2026</td><td>3 Dec 2026</td><td>Raden &amp; emyyrm</td></tr>
    <tr><td>9.</td><td>Improving the admin page and database error handling</td><td>3 Dec 2026</td><td>3 Dec 2026</td><td>Raden</td></tr>
  </tbody>
</table>

<div class="pagebreak"></div>

<h2>APPENDIX A &mdash; IMAGE INSERTION CHECKLIST</h2>

<p>This report is a working draft. The following screenshots should be captured from the actual experiment environment and inserted in place of the placeholders. Use a consistent browser/terminal size and hide any personal or secret information.</p>

<table class="checklist">
  <thead><tr><th>Figure</th><th>Where</th><th>What to capture</th><th>Status</th></tr></thead>
  <tbody>
    <tr><td>Figure 1</td><td>System Analysis</td><td>Architecture diagram: browser, web container, database, phpMyAdmin, GitHub Actions, self-hosted runner</td><td>Generated</td></tr>
    <tr><td>Figure 2</td><td>Step 1 &mdash; Push</td><td>Git Bash: <code>git add .</code>, <code>git commit</code>, <code>git push origin main</code></td><td>To capture</td></tr>
    <tr><td>Figure 3</td><td>Step 2 &mdash; Repository</td><td>GitHub repository file list and commit history</td><td>Captured</td></tr>
    <tr><td>Figure 4</td><td>Step 3 &mdash; Merge</td><td>Terminal: <code>git checkout main</code>, <code>git pull</code>, <code>git merge</code></td><td>To capture</td></tr>
    <tr><td>Figure 5</td><td>Step 3 &mdash; Branches</td><td>GitHub Pull Requests / branches page</td><td>Captured</td></tr>
    <tr><td>Figure 6</td><td>Step 4 &mdash; Deployment</td><td>Login page at <code>http://localhost:8081</code></td><td>Captured</td></tr>
    <tr><td>Figure 7</td><td>Step 5 &mdash; Database</td><td>phpMyAdmin showing the <code>mone</code> database</td><td>To capture</td></tr>
    <tr><td>Figure 8</td><td>Step 6 &mdash; Runner</td><td>GitHub &rarr; Settings &rarr; Actions &rarr; Runners</td><td>To capture</td></tr>
    <tr><td>Figure 9</td><td>Step 7 &mdash; Workflow</td><td>GitHub Actions run history with green checks</td><td>Captured</td></tr>
  </tbody>
</table>

<h2>APPENDIX B &mdash; LESSONS LEARNED</h2>

<p>Several practical issues appeared during the implementation and are worth documenting:</p>

<ol>
  <li><strong>Bind mount and Docker Desktop on Windows.</strong> Running <code>docker compose up -d</code> from a WSL terminal can mount <code>/mnt/c/...</code> as an empty directory in Docker Desktop, causing all pages to return <code>404 Not Found</code>. Running the same command from PowerShell or CMD resolves the problem because Docker Desktop receives a Windows path.</li>
  <li><strong>Database schema changes.</strong> Adding a column to an existing database requires a migration, not only an edit to <code>database/mone.sql</code>, because the SQL file is imported only when the database volume is first created.</li>
  <li><strong>Health checks must test the database.</strong> A web server can respond with HTTP 200 even when the database is unreachable. The <code>health.php</code> endpoint therefore runs a simple query and returns HTTP 503 when the database is not available.</li>
  <li><strong>Clear error messages.</strong> Connection errors and query/schema errors should be distinguished in the user interface, so a missing column is not mistaken for a stopped MySQL server.</li>
</ol>

<h2>REFERENCES</h2>

<ul class="refs">
  <li>MONE source code repository. <em>GitHub</em>. https://github.com/rdenmkyla/mone-apps</li>
  <li>Docker Documentation. https://docs.docker.com/</li>
  <li>GitHub Actions Documentation. https://docs.github.com/en/actions</li>
  <li>PHP Manual. https://www.php.net/manual/en/</li>
  <li>MySQL 8.0 Reference Manual. https://dev.mysql.com/doc/refman/8.0/en/</li>
  <li>Apache HTTP Server Documentation. https://httpd.apache.org/docs/</li>
</ul>
