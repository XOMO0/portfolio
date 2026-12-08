---
title: "DASHE POS — Offline Retail POS & Inventory System"
category: "Software Product"
summary: "Offline-first retail point-of-sale and inventory desktop application built for small retail and kirana stores."
outcome: "Offline-first desktop POS and inventory app with billing, barcode checkout, GST calculations, four-language support, and CI/CD packaging — more updates coming."
role: "Sole Developer — Led Flutter UI development, local SQLite schema design, Riverpod state management, and CI/CD release packaging."
status: "published"
featured: true
order: 1
timeline: "Active · Updates Coming"
tech:
  - "Flutter"
  - "Dart"
  - "SQLite"
  - "Riverpod"
  - "GitHub Actions"
links:
  live: null
  source: null
  video: null
cover:
  src: "/images/projects/dashe-pos/dashe-pos-main.png"
  width: 1024
  height: 664
  alt: "DASHE POS desktop application showing full navigation sidebar, billing workspace, cash pad, and hardware status bar"
gallery:
  - src: "/images/projects/dashe-pos/products-inventory.jpg"
    width: 1024
    height: 640
    alt: "DASHE POS Products and Inventory catalog with stock alerts and barcode scan controls"
    caption: "Products & Inventory — Total stock KPIs, low-stock and expiry alerts, barcode lookup, and grid/list/table views."
  - src: "/images/projects/dashe-pos/billing-multilingual.png"
    width: 1024
    height: 640
    alt: "DASHE POS Billing checkout with Marathi item labels, Cash/UPI/Card/Udhar options, and GST breakdown"
    caption: "Multi-Language Billing — Regional Marathi catalog items alongside GST/CGST/SGST tax breakdown and tender modes."
  - src: "/images/projects/dashe-pos/billing-barcode-checkout.png"
    width: 1024
    height: 640
    alt: "DASHE POS Barcode checkout and fast cash tender screen"
    caption: "Fast Barcode Checkout — Instant cart billing, quick cash pad denominations, and F5 print workflow."
  - src: "/images/projects/dashe-pos/settings-appearance.png"
    width: 1024
    height: 640
    alt: "DASHE POS Settings screen for store GST details, localization, backup, licensing, and themes"
    caption: "Store Configuration & Themes — Store GST profile, localization, backup/data tools, offline licensing, and accent palettes."
architecture: null
walkthrough: null
---

## Overview

Designed and built an offline-first retail point-of-sale and inventory desktop application for small retail and kirana stores using Flutter, Dart, SQLite, and Riverpod.

## Problem

Small retail and kirana stores often operate with unreliable internet connections and need fast local billing, barcode lookup, and stock control without cloud lock-in.

## What I built

- Billing and barcode-scanner checkout workflow
- Fast product search with local SQLite inventory tracking
- Sales reporting dashboard with CSV export
- Offline licensing workflow
- Four-language interface
- Automated Windows installer builds through GitHub Actions

## Architecture

A local-first Windows desktop client built with Flutter and Riverpod for reactive state management, embedded SQLite for zero-latency persistence, and GitHub Actions for repeatable CI/CD packaging.

## Result

Delivered a working offline desktop POS workflow with automated release packaging. **Further updates and upcoming builds are actively on the way** — licensing audit details, automated test counts, and store metrics are pending export from the source repository.
