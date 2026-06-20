# Google Cloud Platform (GCP) Deployment Guide

This guide outlines three paths to deploy the **EcoSphere Carbon Footprint Tracker** to GCP. 

> [!TIP]
> **Recommended Method**: **Option 1: Google Cloud Run** using Google Cloud Shell. It builds and deploys your code in the cloud, meaning you do not need Docker or the gcloud SDK installed on your local computer.

---

## Prerequisites
1. A **Google Cloud Account** (sign up at [console.cloud.google.com](https://console.cloud.google.com)).
2. An active **GCP Project**. Note your **Project ID** (e.g., `ecosphere-391204`).
3. Enabled billing for your project (Cloud Run offers a generous free tier of 2 million requests/month).

---

## Accessing Google Cloud Shell
Instead of installing command-line tools locally, you can use the **Google Cloud Shell**, which comes pre-configured with `git`, `gcloud`, and `docker`:
1. Go to the [Google Cloud Console](https://console.cloud.google.com).
2. Click the **Activate Cloud Shell** icon (a terminal prompt logo `>_`) in the top-right toolbar.
3. Once the terminal loads, upload your project files or clone your repository there.

To set your active project in Cloud Shell, run:
```bash
gcloud config set project YOUR_PROJECT_ID
```
*(Replace `YOUR_PROJECT_ID` with your actual GCP Project ID)*

---

## Option 1: Deploy to Google Cloud Run (Recommended)
Google Cloud Run runs containerized web apps serverlessly, autoscaling down to zero instances when traffic is idle.

### Step 1: Enable the required API Services
Run this command in Cloud Shell to enable Cloud Build and Cloud Run APIs:
```bash
gcloud services enable cloudbuild.googleapis.com run.googleapis.com
```

### Step 2: Build and Deploy with Cloud Build
Inside the folder containing the project files (where `cloudbuild.yaml` and `Dockerfile` are located), execute:
```bash
gcloud builds submit --config cloudbuild.yaml
```

**What this command does:**
1. Uploads the source code to Google Cloud Build.
2. Compiles the Nginx Docker container in the cloud.
3. Saves the built image to Container Registry.
4. Deploys the service to **Cloud Run** in the `us-central1` region.
5. Returns a public, secure HTTPS URL (e.g., `https://ecosphere-app-xxxxxx-uc.a.run.app`).

---

## Option 2: Deploy to Google App Engine Standard
App Engine is a fully-managed Platform-as-a-Service. Using the static-file handlers in `app.yaml`, App Engine will host the site directly.

### Step 1: Enable App Engine
Run this command to create an App Engine application instance in your project (only needs to be done once per project):
```bash
gcloud app create --region=us-central
```

### Step 2: Deploy the Application
Inside your project directory, execute:
```bash
gcloud app deploy app.yaml
```
- Confirm the action by typing `Y` when prompted.
- Once complete, view the application using:
```bash
gcloud app browse
```

---

## Option 3: Deploy to Google Cloud Storage (Static Website Hosting)
This is the cheapest option. It serves your static files directly out of a Cloud Storage bucket, bypassing servers entirely.

### Step 1: Create a public storage bucket
Run the following commands in Cloud Shell:
```bash
# Define a bucket name (must be globally unique, e.g., ecosphere-static-yourname)
BUCKET_NAME="ecosphere-static-website"

# Create the bucket
gsutil mb -c standard -l us-central1 gs://$BUCKET_NAME

# Enable public read permissions on the bucket
gsutil iam ch allUsers:objectViewer gs://$BUCKET_NAME
```

### Step 2: Configure the bucket as a website
Define the entry point and error page:
```bash
gsutil web set -m index.html -e index.html gs://$BUCKET_NAME
```

### Step 3: Upload the files
Upload all project files to the bucket:
```bash
gsutil -m rsync -r . gs://$BUCKET_NAME
```
*(Exclude config files like `app.yaml`, `Dockerfile`, `cloudbuild.yaml` if desired using `-x` flags).*

Your website will be available publicly at:
`https://storage.googleapis.com/YOUR_BUCKET_NAME/index.html`
