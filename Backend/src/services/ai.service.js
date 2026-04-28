// const { GoogleGenAI } = require("@google/genai")
const {z} = require("zod")
const { zodToJsonSchema } = require("zod-to-json-schema")
const puppeteer = require("puppeteer");

const OpenAI = require("openai")

const client = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
})



// const ai = new GoogleGenAI({
//     apiKey : process.env.GOOGLE_GENAI_API_KEY
// })


// async function invokeGeminiAi(){

//     const response = await ai.models.generateContent({
//         model:"gemini-2.5-flash",
//         contents : "Hello gemini ! explain what is Interview ?"
//     })

//     console.log(response.text)

// }


const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job describe"),
    technicalQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Technical questions that can be asked in the interview along with their intention and how to answer them"),
    behavioralQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Behavioral questions that can be asked in the interview along with their intention and how to answer them"),
    skillGaps: z.array(z.object({
        skill: z.string().describe("The skill which the candidate is lacking"),
        severity: z.enum([ "low", "medium", "high" ]).describe("The severity of this skill gap, i.e. how important is this skill for the job and how much it can impact the candidate's chances")
    })).describe("List of skill gaps in the candidate's profile along with their severity"),
    preparationPlan: z.array(z.object({
        day: z.number().describe("The day number in the preparation plan, starting from 1"),
        focus: z.string().describe("The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc."),
        tasks: z.array(z.string()).describe("List of tasks to be done on this day to follow the preparation plan, e.g. read a specific book or article, solve a set of problems, watch a video etc.")
    })).describe("A day-wise preparation plan for the candidate to follow in order to prepare for the interview effectively"),
    title: z.string().describe("The title of the job for which the interview report is generated"),
})


async function generateInterviewReport({ resume, selfDescription, jobDescription }) {

    const prompt = `
Generate an interview report in STRICT JSON format.

IMPORTANT RULES:
- Return ONLY valid JSON (no extra text)
- Do NOT return strings where arrays/objects are expected
- Follow the exact structure

FORMAT:

{
  "matchScore": number,
  "technicalQuestions": [
    {
      "question": "string",
      "intention": "string",
      "answer": "string"
    }
  ],
  "behavioralQuestions": [
    {
      "question": "string",
      "intention": "string",
      "answer": "string"
    }
  ],
  "skillGaps": [
    {
      "skill": "string",
      "severity": "low | medium | high"
    }
  ],
  "preparationPlan": [
    {
      "day": number,
      "focus": "string",
      "tasks": ["string"]
    }
  ],
  "title": "string"
}

Now generate based on:

Resume: ${resume}
Self Description: ${selfDescription}
Job Description: ${jobDescription}
`

    const completion = await client.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
            { role: "system", content: "You are an expert interview coach." },
            { role: "user", content: prompt }
        ],
        temperature: 0.7
    })

    const text = completion.choices[0].message.content

  const parsed = safeJSONParse(text)

// 🔥 FALLBACK FIX (IMPORTANT)
if (!Array.isArray(parsed.technicalQuestions)) {
    parsed.technicalQuestions = []
}

if (!Array.isArray(parsed.behavioralQuestions)) {
    parsed.behavioralQuestions = []
}

if (!Array.isArray(parsed.skillGaps)) {
    parsed.skillGaps = []
}

if (!Array.isArray(parsed.preparationPlan)) {
    parsed.preparationPlan = []
}

if (typeof parsed.matchScore !== "number") {
    parsed.matchScore = 0
}

// 👇 ZOD VALIDATION
const validatedData = interviewReportSchema.parse(parsed)

return validatedData
}


async function generatePdfFromHtml(htmlContent) {
    const browser = await puppeteer.launch()
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle0" })

    const pdfBuffer = await page.pdf({
        format: "A4", margin: {
            top: "20mm",
            bottom: "20mm",
            left: "15mm",
            right: "15mm"
        }
    })

    await browser.close()

    return pdfBuffer
}



async function generateResumePdf({ resume, selfDescription, jobDescription }) {

   const prompt = `
Generate a professional resume in HTML format.

IMPORTANT RULES:
- Return ONLY valid JSON
- Do NOT add extra text

FORMAT:
{
  "html": "<html>...</html>"
}

Resume: ${resume}
Self Description: ${selfDescription}
Job Description: ${jobDescription}
`

    const completion = await client.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
            { role: "system", content: "You are a professional resume writer." },
            { role: "user", content: prompt }
        ],
        temperature: 0.7
    })

    const text = completion.choices[0].message.content
    const jsonContent = safeJSONParse(text)

    if (!jsonContent.html) {
    throw new Error("HTML not generated by AI")
}

    const pdfBuffer = await generatePdfFromHtml(jsonContent.html)

    return pdfBuffer
}

function safeJSONParse(text) {
    try {
        return JSON.parse(text)
    } catch (error) {
        // agar extra text ho to JSON extract karega
        const match = text.match(/\{[\s\S]*\}/)
        if (match) {
            return JSON.parse(match[0])
        }
        throw new Error("Invalid JSON response from AI")
    }
}



module.exports = {
   // invokeGeminiAi,
    generateInterviewReport,
    generateResumePdf
}