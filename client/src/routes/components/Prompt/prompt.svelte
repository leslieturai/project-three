

<script>
    import { setCurrId } from "../../state/state.svelte";


    let { prompt_name, prompt_difficulty, date_created, prompt_id, iterations } = $props()

</script>


<style>
    div.prompt-link {
        border: 0.15rem solid black;
        width: 25%;
        padding: 0.5rem;
    }

    .prompt-difficulty > span {
        color: rgb(99, 163, 3);
    }
</style>


<div class="prompt-link">
        <a href="../PromptPage" class="prompt-name" 
            onclick={((e) => {
                setCurrId(prompt_id)
            })}
        
        >{prompt_name}</a>
        <p class="prompt-iteration">Iterations: {iterations}</p>
        <p class="prompt-difficulty">Difficulty <span>{prompt_difficulty}</span></p>
        <p class="prompt-date-added">{date_created.slice(0, date_created.search("T"))}d</p>
        <p class="last-written">???</p>
    </div>