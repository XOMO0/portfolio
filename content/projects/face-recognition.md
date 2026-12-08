---
title: "Face Recognition Attendance System"
category: "Computer Vision"
summary: "CPU-optimized real-time face detection and vector-matching attendance system."
outcome: "CPU-optimized real-time face detection and pgvector identity matching using Python, OpenCV, RetinaFace, and ArcFace."
role: "AI Developer Intern — computer vision pipeline, FastAPI inference service, and vector matching"
status: "published"
featured: true
order: 2
timeline: "Dec 2025 – Jan 2026"
tech:
  - "Python"
  - "OpenCV"
  - "RetinaFace"
  - "ArcFace"
  - "FastAPI"
  - "PostgreSQL"
  - "pgvector"
  - "Streamlit"
links:
  live: null
  source: null
  video: null
cover: null
gallery: []
architecture: null
walkthrough: null
---

## Overview

Built a real-time face recognition and employee attendance pipeline engineered for standard CPU hardware using Python, OpenCV, RetinaFace, ArcFace, FastAPI, and pgvector.

## Problem

Manual attendance logs are slow to audit, while GPU-dependent vision models raise hardware deployment costs for small teams.

## What I built

- CPU-oriented real-time face detection and frame capture pipeline
- ArcFace embedding extraction and pgvector similarity matching
- Employee check-in and check-out attendance workflow
- FastAPI inference backend paired with a Streamlit operator interface

## Architecture

Video frames flow from OpenCV into RetinaFace for face localization and ArcFace for face embeddings, queried via FastAPI against PostgreSQL + pgvector for identity matching.

## Result

Delivered an end-to-end CPU-compatible detection, embedding, and attendance workflow during internship work; benchmark FPS and accuracy figures are pending benchmark logs.

