<script lang="js">
    import { onMount } from "svelte";
    import Prompt from "../Prompt/prompt.svelte";
    import { getPrompts, setPrompts } from "../../state/state.svelte";

    let prompts = $state()


    async function get() {
        let test = await fetch("http://localhost:5000/dashboard")

        test.json().then((data) => {
            setPrompts(data)
            prompts = getPrompts()
        })
        //console.log(test)
    }

    onMount(() => {
        get()
    })
    

</script>


<style>
    section {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        padding: 2rem;
    }

    h2 {
        font-size: 2rem;
    }


</style>

<section>
    <h2>Prompts</h2>
    {#if prompts !== null}
        {#each prompts as p}
            <Prompt prompt_name={p?.prompt_name}
             prompt_difficulty={p?.prompt_difficulty} 
             date_created={p?.date_created}
             prompt_id={p?.prompt_id}
             iterations={p?.iterations}
             ></Prompt>
        {/each}
        
        <!-- <div>{JSON.stringify(prompts)}</div> --> 
    {/if}


    
    <h2>Stats</h2>


</section>