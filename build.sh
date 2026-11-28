#!/usr/bin/env bash
set -o errexit

pip install -r requirements.txt
python manage.py collectstatic --no-input
python manage.py migrate --fake-initial --no-input
python manage.py ensure_schema
python manage.py populate_db --if-empty
