import dotenv from "dotenv";
dotenv.config();

import {createAgent, tool} from "langchain";
import * as z from "zod";
import {ChatOllama} from "@langchain/ollama";
import {SystemMessage, HumanMessage} from "@langchain/core/messages";

const model = new ChatOllama({
  model: "deepseek-v4-flash",
  apiKey: process.env.OLLAMA_API_KEY,
  baseUrl: "https://ollama.com",
});

const getWeather = tool((input) => `It's rrr always sunny in ${input.city}!`, {
  name: "get_weather",
  description: "Get the weather for a given city",
  schema: z.object({
    city: z.string().describe("The city to get the weather for"),
  }),
});

const agent = createAgent({
  model,
  tools: [getWeather],
});

const result = await agent.invoke({
  messages: [{role: "user", content: "What's the weather in ?"}],
});

for (const msg of result.messages) {
  console.log(`[${msg.getType()}]: ${msg.content}`);
}
