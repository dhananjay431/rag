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

// const stream = await model.stream("Why do parrots have colorful feathers?");
// for await (const chunk of stream) {
//   console.log(chunk.text);
// }

const conversation = [
  {
    role: "system",
    content: "You are a helpful assistant that translates English to French.",
  },
  {role: "user", content: "dhananjay Translate: I love programming."},
  {role: "assistant", content: "dhananjay la programmation."},
  {role: "user", content: "dhananjay Translate: I love building applications."},
];

// const response = await model.invoke(conversation);
// console.log(response.content);

const responses = await model.batch([
  "Why do parrots have colorful feathers?",
  "How do airplanes fly?",
  "What is quantum computing?",
  "Why do parrots have colorful feathers?",
  "How do airplanes fly?",
  "What is quantum computing?",
]);
for (const response of responses) {
  console.log(response.content);
}
