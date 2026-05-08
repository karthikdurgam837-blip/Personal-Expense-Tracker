import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: (process.env as any).GEMINI_API_KEY });

const addTransactionFunction: FunctionDeclaration = {
  name: "addTransaction",
  description: "Add a new financial transaction (expense or income).",
  parameters: {
    type: Type.OBJECT,
    properties: {
      description: {
        type: Type.STRING,
        description: "A short description of the transaction (e.g. 'Coffee', 'Salary', 'Uber ride').",
      },
      amount: {
        type: Type.NUMBER,
        description: "The numerical amount. Positive for income, negative for expenses.",
      },
      date: {
        type: Type.STRING,
        description: "The date of the transaction in YYYY-MM-DD format. Default to today if not specified.",
      },
      payment_method: {
        type: Type.STRING,
        description: "The method used (e.g. 'Cash', 'Card', 'UPI'). Default to 'UPI' if not specified.",
      },
    },
    required: ["description", "amount"],
  },
};

export async function processVoiceCommand(command: string) {
  const model = "gemini-3-flash-preview";
  
  const response = await ai.models.generateContent({
    model,
    contents: command,
    config: {
      systemInstruction: `You are a helpful financial voice assistant. 
      Your job is to parse the user's voice command and extract transaction details.
      If the user says something like 'I spent 500 on dinner', you should call the addTransaction function with amount -500 and description 'Dinner'.
      If the user says 'I got my salary of 50000', call it with amount 50000 and description 'Salary'.
      Always use the current date if not specified. Today is ${new Date().toISOString().split('T')[0]}.`,
      tools: [{ functionDeclarations: [addTransactionFunction] }],
    },
  });

  const functionCalls = response.functionCalls;
  if (functionCalls) {
    return {
      type: "action",
      action: functionCalls[0].name,
      args: functionCalls[0].args,
      text: "Processing your request..."
    };
  }

  return {
    type: "text",
    text: response.text || "I'm sorry, I didn't catch that. Could you repeat?"
  };
}
