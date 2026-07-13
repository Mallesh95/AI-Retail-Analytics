import docx
from docx.shared import Inches, Pt
import os

TEMPLATE_PATH = r"C:\DEV\Projects\Experiments\AI-Retail-Analytics\reports\Report_Template_CoverPages (1).docx"
OUTPUT_PATH = r"C:\DEV\Projects\Experiments\AI-Retail-Analytics\reports\AI_Retail_Analytics_Report.docx"
FIGURES_DIR = r"C:\DEV\Projects\Experiments\AI-Retail-Analytics\AI-Retail-Analytics\reports\figures"

def add_heading_bold(doc, text, level):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.bold = True
    if level == 1:
        run.font.size = Pt(16)
    else:
        run.font.size = Pt(14)
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(6)

def main():
    doc = docx.Document(TEMPLATE_PATH)
    
    # Replace title placeholders in paragraphs
    for p in doc.paragraphs:
        if '\t' in p.text:
            p.text = p.text.replace('\t', ' "AI-Powered Retail Purchase Analytics Platform" ')
        if '----------------------------------------------------' in p.text:
            p.text = p.text.replace('----------------------------------------------------', ' "AI-Powered Retail Purchase Analytics Platform" ')
            
    # Add a page break before starting the main content
    doc.add_page_break()
    
    # ---------------- Chapter 1: Introduction ----------------
    add_heading_bold(doc, '1. Introduction', level=1)
    doc.add_paragraph('The AI-Powered Retail Purchase Analytics Platform is a comprehensive business intelligence application designed to help modern retail businesses understand their customer behavior, track product performance, and forecast sales accurately.')
    doc.add_paragraph('Built on a modern technology stack (FastAPI Backend, React/Vite Frontend, and Pandas/Scikit-learn for Data Processing and Machine Learning), this platform offers dynamic and cascading filters, drill-down analytics, and real-time machine learning predictions.')
    doc.add_paragraph('The core objectives of the project are:')
    
    doc.add_paragraph('• To provide an interactive, dark-themed dashboard for high-level KPIs.')
    doc.add_paragraph('• To enable real-time filtering (Region -> State -> City) seamlessly across all datasets.')
    doc.add_paragraph('• To apply Machine Learning for accurate Customer Segmentation (K-Means) and Sales Prediction (Linear Regression).')

    # ---------------- Chapter 2: Dataset ----------------
    add_heading_bold(doc, '2. Dataset Description', level=1)
    doc.add_paragraph('The dataset utilized in this project comprises 18,000 synthetic retail transaction records designed to mimic a real-world e-commerce or large-scale retail operation. It contains crucial features spanning across customer demographics, product categories, regional location, financial metrics, and chronological sales data.')
    doc.add_paragraph('Data preprocessing involved cleaning missing values, encoding categorical variables using Label Encoders, and scaling numerical features appropriately for Machine Learning algorithms.')

    # ---------------- Chapter 3: Architecture ----------------
    add_heading_bold(doc, '3. Architecture & System Design', level=1)
    doc.add_paragraph('The architecture is divided into three distinct layers:')
    
    add_heading_bold(doc, '3.1 Frontend (Presentation Layer)', level=2)
    doc.add_paragraph('Developed using React 18, TypeScript, and Vite. The UI leverages a responsive grid system, Tailwind CSS for styling, and Recharts for dynamic data visualization. React Query manages global state and API caching.')

    add_heading_bold(doc, '3.2 Backend (Application Layer)', level=2)
    doc.add_paragraph('Built using FastAPI (Python), ensuring high-performance asynchronous API endpoints. A robust filtering engine uses Pandas DataFrames to perform fast in-memory dataset masking based on incoming query parameters.')

    add_heading_bold(doc, '3.3 Machine Learning (Intelligence Layer)', level=2)
    doc.add_paragraph('Utilizes Scikit-Learn to provide predictive models on-demand. The models are trained on the underlying dataset and exposed via REST APIs to return predictions in real-time.')

    # ---------------- Chapter 4: Visualizations & Analytics ----------------
    add_heading_bold(doc, '4. Visualizations & Analytics', level=1)
    doc.add_paragraph('The platform consists of several specialized analytics views. Below are the key dashboards and their visual representations.')

    def add_image_section(title, filename, description):
        add_heading_bold(doc, title, level=2)
        doc.add_paragraph(description)
        img_path = os.path.join(FIGURES_DIR, filename)
        if os.path.exists(img_path):
            doc.add_picture(img_path, width=Inches(6.0))
        else:
            doc.add_paragraph(f'[Image {filename} not found]')
            
    add_image_section('4.1 Main Dashboard', 'main_dashboard.png', 'The main dashboard provides a high-level overview of Total Revenue, Orders, and Customers. It includes time-series charts for revenue trends and a geographical heatmap equivalent for top states.')
    add_image_section('4.2 Customer Analytics', 'customer_analytics.png', 'Analyzes customer demographics, average order values, and retention metrics.')
    add_image_section('4.3 Product Analytics', 'product_analytics.png', 'Focuses on category performance, inventory turnover, and profit margins across different subcategories.')
    add_image_section('4.4 Regional Analytics', 'regional_analytics.png', 'Highlights performance metrics segregated by geographic territories (North, South, East, West).')
    add_image_section('4.5 Business Insights', 'business_insights.png', 'Actionable insights derived from the data, highlighting anomalies, top performers, and areas of concern.')

    # ---------------- Chapter 5: Machine Learning Models ----------------
    add_heading_bold(doc, '5. Machine Learning Models', level=1)
    
    add_image_section('5.1 Sales Prediction (Linear Regression)', 'sales_prediction.png', 'A Linear Regression model trained on 14 core features to forecast future revenue based on historical trends, discounts, and seasonality. The system plots Actual vs Predicted revenues and residual error distributions.')
    
    add_image_section('5.2 Customer Segmentation (K-Means Clustering)', 'customer_segmentation.png', 'An unsupervised K-Means clustering algorithm that divides the customer base into distinct segments (e.g., Champions, Loyal Customers, At Risk) based on their purchasing behavior (RFM analysis).')

    # ---------------- Chapter 6: Conclusion ----------------
    add_heading_bold(doc, '6. Conclusion', level=1)
    doc.add_paragraph('The AI-Powered Retail Purchase Analytics Platform successfully demonstrates the integration of modern web technologies with data science. By providing real-time, interactive filtering alongside advanced machine learning capabilities, the platform equips business stakeholders with the necessary tools to make data-driven decisions seamlessly.')

    # Save the document
    doc.save(OUTPUT_PATH)
    print(f"Report successfully saved to {OUTPUT_PATH}")

if __name__ == "__main__":
    main()
