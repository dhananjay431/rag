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

const search = tool(({query}) => `Results for: ${query}`, {
  name: "search",
  description: "Search for information",
  schema: z.object({
    query: z.string().describe("The query to search for"),
  }),
});

const getWeather = tool(({location}) => `Weather in ${location}: Sunny, 72°F`, {
  name: "get_weather",
  description: "Get weather information for a location",
  schema: z.object({
    location: z.string().describe("The location to get weather for"),
  }),
});

const agent = createAgent({
  model,
  tools: [search, getWeather],
});

const result = await agent.invoke({
  messages: [{role: "user", content: "where is this sangamner?"}],
});

for (const msg of result.messages) {
  console.log(`[${msg.getType()}]: ${msg.content}`);
}
