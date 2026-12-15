

export class Prompts {
    prompt_name!: string;
    prompt_id!: number;
    prompt_difficulty!: string;
    date_created!: Date;
    iterations!: number;
}

export class Iterations {
    
}

export class currPrompt extends Prompts {
    curr_id!: number;
}

let prompts: Prompts[] = $state([]);
let currId: number = $state(-1)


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