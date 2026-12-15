

export class Prompts {
    prompt_name!: string;
    prompt_id!: number;
    prompt_difficulty!: string;
    date_created!: Date;
    iterations!: number;
}

export class Iterations {
    iter_id!: string;
    date_created!: Date;
    prompt_id!: number;
    content!: string;
}

export class currPrompt extends Prompts {
    curr_id!: number;
}

export class currIterations extends Iterations {
    iterations!: any;
}

let prompts: Prompts[] = $state([]);
let currId: number = $state(-1)
let currAttempts: Iterations[] = $state([])


export function getPrompts() {
    return prompts;
}

export function setPrompts(prompt_arg: any) {
    prompts = prompt_arg;
}

export function findPrompt(id_arg: number) {
    return prompts.filter((e) => e.prompt_id == id_arg)
}

export function getCurrId () {
    return currId;
}

export function setCurrId (id_arg: number) {
    currId = id_arg;
}

export function setAttempts (iter_arg: Iterations[]) {
    currAttempts = iter_arg;
}

export function getAttempts () {
    return currAttempts
}