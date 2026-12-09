

export class Prompts {
    prompt_name!: string;
    prompt_id!: number;
    prompt_difficulty!: string;
    date_created!: Date;

}

let prompts: Prompts[] = $state([]);



export function getPrompts() {
    return prompts;
}

export function setPrompts(prompt_arg: any) {
    prompts = prompt_arg;
}