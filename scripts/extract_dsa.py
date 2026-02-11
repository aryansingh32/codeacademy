import os
import json
import pandas as pd
from pypdf import PdfReader
import re

RESOURCES_DIR = './resources'
OUTPUT_FILE = './src/data/importedQuestions.json'

def extract_from_excel(filepath):
    questions = []
    try:
        # Read excel file, try multiple engines if needed
        try:
            df = pd.read_excel(filepath)
        except:
            df = pd.read_excel(filepath, engine='openpyxl')
            
        # Normalize headers
        df.columns = [str(c).lower().strip() for c in df.columns]
        
        # Identify relevant columns
        title_col = next((c for c in df.columns if 'problem' in c or 'question' in c or 'title' in c), None)
        url_col = next((c for c in df.columns if 'link' in c or 'url' in c or 'leetcode' in c), None)
        topic_col = next((c for c in df.columns if 'topic' in c or 'category' in c or 'tag' in c), None)
        diff_col = next((c for c in df.columns if 'diff' in c or 'level' in c), None)
        
        if not title_col:
            print(f"Skipping {filepath}: No title column found in {df.columns}")
            return []

        for _, row in df.iterrows():
            title = str(row[title_col]).strip()
            if not title or title.lower() == 'nan': continue
            
            # Clean up title (remove numbering like "1. Two Sum")
            title = re.sub(r'^\d+\.?\s*', '', title)
            
            url = str(row[url_col]).strip() if url_col else ""
            if 'http' not in url: url = ""
            
            topic = str(row[topic_col]).strip() if topic_col else "General"
            if topic.lower() == 'nan': topic = "General"
            
            difficulty = str(row[diff_col]).strip().lower() if diff_col else "medium"
            if 'easy' in difficulty: difficulty = 'easy'
            elif 'hard' in difficulty: difficulty = 'hard'
            else: difficulty = 'medium'
            
            questions.append({
                "title": title,
                "url": url,
                "topic": topic,
                "difficulty": difficulty,
                "pattern": "Imported",
                "source": os.path.basename(filepath)
            })
            
    except Exception as e:
        print(f"Error reading {filepath}: {e}")
        
    return questions

def extract_from_pdf(filepath):
    questions = []
    try:
        reader = PdfReader(filepath)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
            
        # Simple regex to find LeetCode links and surrounding context
        # Pattern: Look for lines with leetcode.com/problems/
        lines = text.split('\n')
        for i, line in enumerate(lines):
            if 'leetcode.com/problems/' in line:
                url_match = re.search(r'(https?://leetcode\.com/problems/[\w-]+/?)', line)
                if url_match:
                    url = url_match.group(1)
                    # Try to find title in previous line or current line
                    title = line.replace(url, '').strip()
                    if len(title) < 5 and i > 0:
                        title = lines[i-1].strip()
                    
                    # Clean title
                    title = re.sub(r'^\d+\.?\s*', '', title)
                    
                    # Heuristic for difficulty
                    difficulty = 'medium'
                    if 'Easy' in line or (i < len(lines)-1 and 'Easy' in lines[i+1]): difficulty = 'easy'
                    elif 'Hard' in line or (i < len(lines)-1 and 'Hard' in lines[i+1]): difficulty = 'hard'
                    
                    questions.append({
                        "title": title or "Unknown Problem",
                        "url": url,
                        "topic": "General",
                        "difficulty": difficulty,
                        "pattern": "Imported",
                        "source": os.path.basename(filepath)
                    })
                    
    except Exception as e:
        print(f"Error reading PDF {filepath}: {e}")
        
    return questions

def main():
    all_questions = []
    
    if not os.path.exists(RESOURCES_DIR):
        print(f"Directory {RESOURCES_DIR} not found!")
        return

    print(f"Scanning {RESOURCES_DIR}...")
    
    for filename in os.listdir(RESOURCES_DIR):
        filepath = os.path.join(RESOURCES_DIR, filename)
        
        if filename.endswith('.xlsx') or filename.endswith('.xls'):
            print(f"Processing Excel: {filename}")
            questions = extract_from_excel(filepath)
            all_questions.extend(questions)
            print(f"  Found {len(questions)} questions")
            
        elif filename.endswith('.pdf'):
            print(f"Processing PDF: {filename}")
            questions = extract_from_pdf(filepath)
            all_questions.extend(questions)
            print(f"  Found {len(questions)} questions")
            
    # Deduplicate by URL or Title
    unique_questions = {}
    for q in all_questions:
        key = q['url'] if q['url'] else q['title']
        if key not in unique_questions:
            unique_questions[key] = q
            
    final_list = list(unique_questions.values())
    
    print(f"Total unique questions extracted: {len(final_list)}")
    
    # Save to JSON
    with open(OUTPUT_FILE, 'w') as f:
        json.dump(final_list, f, indent=2)
        
    print(f"Saved to {OUTPUT_FILE}")

if __name__ == "__main__":
    main()
