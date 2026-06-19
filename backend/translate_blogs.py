#!/usr/bin/env python3
"""
Script to translate blogs to multiple languages using Gemini
"""
import asyncio
import os
import sys
from dotenv import load_dotenv

load_dotenv()

from emergentintegrations.llm.chat import LlmChat, UserMessage
from config import db

EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY")

LANGUAGES = {
    "en": "English",
    "zh": "Chinese (Simplified)",
    "fr": "French",
    "it": "Italian",
    "sv": "Swedish"
}

async def translate_text(text: str, target_lang: str, target_lang_name: str) -> str:
    """Translate text to target language using Gemini"""
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"translate-{target_lang}",
        system_message=f"""You are a professional translator. Translate the following text to {target_lang_name}. 
        
IMPORTANT RULES:
1. Maintain ALL HTML tags exactly as they are (<h2>, <p>, <strong>, <ul>, <li>, <blockquote>, etc.)
2. Only translate the text content, not the HTML structure
3. Keep technical terms like "Claude Code", "API", "RRHH", "ML", "IA" as appropriate for the target language
4. Preserve any numbers and statistics
5. Return ONLY the translated text, no explanations or comments
6. For Chinese, use Simplified Chinese characters"""
    ).with_model("gemini", "gemini-2.5-flash")
    
    user_message = UserMessage(text=f"Translate this to {target_lang_name}:\n\n{text}")
    
    response = await chat.send_message(user_message)
    # Response is already a string
    if hasattr(response, 'content'):
        return response.content.strip()
    return str(response).strip()


async def translate_blog(blog: dict, lang_code: str, lang_name: str) -> dict:
    """Translate a blog's title, excerpt and content"""
    print(f"  Translating to {lang_name}...")
    
    # Translate title
    title = await translate_text(blog["title"], lang_code, lang_name)
    print(f"    ✓ Title done")
    
    # Translate excerpt
    excerpt = await translate_text(blog["excerpt"], lang_code, lang_name)
    print(f"    ✓ Excerpt done")
    
    # Translate content (HTML)
    content = await translate_text(blog["content"], lang_code, lang_name)
    print(f"    ✓ Content done")
    
    return {
        "title": title,
        "excerpt": excerpt,
        "content": content
    }


async def main():
    print("=" * 60)
    print("BLOG TRANSLATION SCRIPT")
    print("=" * 60)
    
    # Get all blogs
    blogs = await db.blogs.find({}, {"_id": 0}).to_list(100)
    print(f"\nFound {len(blogs)} blogs to translate")
    
    for blog in blogs:
        print(f"\n📝 Processing: {blog['title'][:50]}...")
        
        translations = blog.get("translations", {})
        
        for lang_code, lang_name in LANGUAGES.items():
            # Check if translation already exists and has content
            existing = translations.get(lang_code, {})
            if existing.get("content") and len(existing.get("content", "")) > 1000:
                print(f"  ⏭️  {lang_name} already translated, skipping...")
                continue
            
            try:
                translation = await translate_blog(blog, lang_code, lang_name)
                translations[lang_code] = translation
                print(f"  ✅ {lang_name} complete!")
            except Exception as e:
                print(f"  ❌ Error translating to {lang_name}: {e}")
                continue
        
        # Update the blog with translations
        result = await db.blogs.update_one(
            {"slug": blog["slug"]},
            {"$set": {"translations": translations}}
        )
        print(f"  💾 Saved translations for {blog['slug']}")
    
    print("\n" + "=" * 60)
    print("TRANSLATION COMPLETE!")
    print("=" * 60)


if __name__ == "__main__":
    asyncio.run(main())
