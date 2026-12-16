"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prompt_sync_1 = __importDefault(require("prompt-sync"));
const prompt = (0, prompt_sync_1.default)({ sigint: true });
/* Diagnóstico: qué devuelve prompt-sync cuando se acaba la entrada. */
const entrada = prompt("opcion: ");
console.log(JSON.stringify({ valor: entrada, tipo: typeof entrada }));
console.log("fin");
