# Restoring a SQLite backup

1. Stop the application: `docker compose down`.
2. Identify the desired `assessment-*.sqlite` and `auth-*.sqlite` files in `backups/`.
3. Inspect the named Docker volumes with `docker volume ls` and confirm their names.
4. Copy each backup into its matching volume at `/data/assessment.db` and `/data/auth.sqlite` using a temporary container with the corresponding volume mounted.
5. Start the application: `docker compose up -d`.
6. Verify registration/sign-in, the assessment catalogue and previous attempts.

Do not overwrite the live database while application containers are running. Keep an additional copy of the current volumes before restoring.
