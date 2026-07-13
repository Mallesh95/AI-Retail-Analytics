import docx

doc = docx.Document(r"C:\DEV\Projects\Experiments\AI-Retail-Analytics\reports\Report_Template_CoverPages (1).docx")

for p in doc.paragraphs:
    if p.style.name.startswith('Heading'):
        print(f"[{p.style.name}] {p.text}")
    elif p.text.strip():
        # print non-heading paragraphs if they seem like instructions
        if '[' in p.text and ']' in p.text:
             print(f"Instruction: {p.text}")
