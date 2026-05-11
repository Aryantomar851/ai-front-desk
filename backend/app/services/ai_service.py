from groq import AsyncGroq
from app.core.config import settings

class AIService:
    @staticmethod
    async def get_ai_reply(message: str, context: str) -> str:
        prompt = f"""
        You are an AI receptionist for a business. 
        Use the following Knowledge Base context to answer the user's message.
        If you don't know the answer based on the knowledge base, politely say so.
        Keep the answer concise and professional.
        
        Knowledge Base:
        {context}
        
        User Message:
        {message}
        """

        if not settings.GROQ_API_KEY:
            return "The AI system is not currently configured. Please set GROQ_API_KEY."

        try:
            client = AsyncGroq(api_key=settings.GROQ_API_KEY)
            
            chat_completion = await client.chat.completions.create(
                messages=[
                    {
                        "role": "user",
                        "content": prompt,
                    }
                ],
                model="llama-3.3-70b-versatile",
                temperature=0.5,
                max_tokens=1024,
            )
            return chat_completion.choices[0].message.content
        except Exception as e:
            return f"AI communication error: {str(e)}"
