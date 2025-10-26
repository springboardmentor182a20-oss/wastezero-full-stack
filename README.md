# wastezero-full-stack

git clone < url >

git config <username>

git config <email>

- Task is assigned.
    
  git branch
  git checkout main-group-A
  git pull origin main-group-A
  git checkout -b <featrue branch name>

- Started working in the task

  git add .
  - add unwanted files to .gitignore
  git commit -m "commit message"
  git push origin <feature branch name>

- Task is finished in local.
  git fetch origin -> gets all the latest code and branch info to the local
  git merge origin/main-group-A

  **merge conflicts will arise***
  - accept incoming changes  ->> remove your code(old code or you have not touched the code ever) and get the new code
  - accept current changes   ->> remove the code in main branch and keep only your code....
  - accept both changes  ->> if you want both the codes.

  
  git add .
  git commit -m "merge conflicts resolved"

  git branch
  git push origin <feature branch name>  



---- Raise the PR

base branch = main-group branch.....


------ 

git rm -r --cached node_modules
git rm <filename> - removes unwanted files from the commit.







