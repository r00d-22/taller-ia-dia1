#!/usr/bin/env node
const readline = require('readline');
// Calculadora básica CLI (Node.js)
// Guardar como prueba.js y ejecutar: node prueba.js

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: 'calc> '
});

console.log('Calculadora básica. Escribe una expresión, "help" o "exit". Ej: 2+2, 3*(4+5), 50%');
rl.prompt();

function safeEvaluate(input) {
    const expr = input.trim();
    if (!expr) throw new Error('Expresión vacía');

    // Comandos especiales
    if (expr.toLowerCase() === 'help') {
        return 'Operadores soportados: + - * / % ^ (potencia con ^) y paréntesis. Ej: 2^3, 50% -> 0.5';
    }

    // Validar caracteres permitidos: dígitos, operadores, paréntesis, punto y espacios
    if (!/^[0-9+\-*/%().\s^]+$/.test(expr)) {
        throw new Error('Caracteres no permitidos en la expresión');
    }

    // Reemplazar porcentajes como "50%" -> "(50/100)"
    const withPercent = expr.replace(/(\d+(\.\d+)?)%/g, '($1/100)');

    // Reemplazar ^ por ** para potencia en JS
    const jsExpr = withPercent.replace(/\^/g, '**');

    // Evaluar de forma controlada
    try {
        // Use Function instead of eval for slightly clearer intent
        const result = Function('"use strict"; return (' + jsExpr + ')')();
        if (typeof result === 'number' && isFinite(result)) return result;
        throw new Error('Resultado no es un número finito');
    } catch (err) {
        throw new Error('Error al evaluar la expresión: ' + (err && err.message ? err.message : String(err)));
    }
}

rl.on('line', (line) => {
    const input = line.trim();
    if (!input) { rl.prompt(); return; }
    if (input.toLowerCase() === 'exit' || input.toLowerCase() === 'quit') {
        rl.close();
        return;
    }

    try {
        const output = safeEvaluate(input);
        console.log('= ' + output);
    } catch (err) {
        console.log('Error:', err.message);
    }
    rl.prompt();
}).on('close', () => {
    console.log('Adiós.');
    process.exit(0);
});