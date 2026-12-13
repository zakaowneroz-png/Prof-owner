# تعليمات دائمة لـ Claude

## التحليل: Apify وليس vidIQ
عند أي طلب تحليل (ريل، فيديو، حساب، منافس، تعليقات، ترند…):
- استعمل **Apify** (`mcp__Apify__*`، مثل `apify--web-fetch` و`apify--rag-web-browser`).
- **لا تستعمل vidIQ** للتحليل (`vidiq_watch_shortform_content` وغيرها) إلا إذا طلب المستخدم ذلك صراحةً.
- إذا لم يستطع Apify جلب شيء (مثل ملف الفيديو أو التعليقات)، قل ذلك واقترح أداة Apify المناسبة؛ لا تنتقل إلى vidIQ من تلقاء نفسك.

## Analysis: Apify, not vidIQ
For any analysis request (reels, videos, accounts, competitors, comments, trends), use the Apify tools.
Do not use vidIQ for analysis unless the user explicitly asks for it. If Apify cannot get something,
say so and suggest the matching Apify Actor instead of falling back to vidIQ.
