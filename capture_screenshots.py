import asyncio
from playwright.async_api import async_playwright
import os
import shutil

async def capture_screenshots():
    reports_dir = "reports/figures"
    os.makedirs(reports_dir, exist_ok=True)
    
    # Empty the directory
    for f in os.listdir(reports_dir):
        os.remove(os.path.join(reports_dir, f))
    
    pages = {
        "/": "main_dashboard.png",
        "/customers": "customer_analytics.png",
        "/products": "product_analytics.png",
        "/regions": "regional_analytics.png",
        "/insights": "business_insights.png",
        "/sales-prediction": "sales_prediction.png",
        "/customer-segmentation": "customer_segmentation.png"
    }

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={'width': 1280, 'height': 800})
        page = await context.new_page()

        for route, filename in pages.items():
            print(f"Capturing {route}...")
            await page.goto(f"http://localhost:5173{route}", wait_until="networkidle")
            # Wait a bit for animations
            await page.wait_for_timeout(2000)
            await page.screenshot(path=os.path.join(reports_dir, filename), full_page=True)

        await browser.close()

if __name__ == "__main__":
    asyncio.run(capture_screenshots())
