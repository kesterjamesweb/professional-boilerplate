
import { GoogleGenAI } from '@google/genai';

interface TaskSummaryInput {
    title?: string;
    description?: string | null;
    priority?: string;
    status?: string;
    dueDate?: string | Date | null;
}

export class AIService {

    static async summarizeTasks(
        tasks: TaskSummaryInput[]
    ): Promise<string> {

        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            throw new Error('Gemini API key is not configured.');
        }

        if (tasks.length === 0) {
            return 'There are currently no active tasks. Create some tasks to get an AI summary.';
        }

        const ai = new GoogleGenAI({ apiKey });

        const today = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Manila'
        }).format(new Date());

        const prompt = `
You are an intelligent task management assistant.

Analyze the following task data and generate a useful,
personalized AI Task Summary.

Today's date: ${today}

TASK DATA:
${JSON.stringify(tasks, null, 2)}

Create your response using these sections:

1. OVERVIEW
Explain the overall task situation, including completed
and pending tasks, and the general progress.

2. PRIORITY FOCUS
Identify important tasks that need attention.
Consider their priority levels and due dates.

3. UPCOMING AND OVERDUE TASKS
Identify approaching deadlines and overdue tasks.
Only mention tasks supported by the provided data.

4. NEXT-STEP IDEAS
Give practical recommendations based on the actual tasks.
Suggest what should be worked on first.

IMPORTANT RULES:
- Use the actual task data provided.
- Do not invent tasks, deadlines, or completion statuses.
- Do not claim a task is overdue unless its due date is before today.
- Consider completed and pending tasks separately.
- Be specific and helpful.
- Use simple, professional English.
- Avoid unnecessary repetition.
- Format the response with clear headings and bullet points.
- If there are no high-priority tasks, say so.
- If all tasks are completed, acknowledge that achievement.
`;

        const response = await ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents: prompt,
            config: {
                temperature: 0.4,
                maxOutputTokens: 800
            }
        });

        const summary = response.text?.trim();

        if (!summary) {
            throw new Error('Gemini returned an empty summary.');
        }

        return summary;
    }
}
