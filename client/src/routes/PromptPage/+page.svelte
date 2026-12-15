<script lang="ts">

    import { getContext, onMount } from "svelte";
    import Attempt from "../components/Attempt/attempt.svelte";
    import Header from "../components/Header/header.svelte";

    import { getCurrId } from "../state/state.svelte";

    import { getPrompts } from "../state/state.svelte";

    let attempts = $state([
        {name: "Attempt-1"},
        {name: "Attempt-2"},
        {name: "Attempt-3"},
        {name: "Attempt-4"},
        {name: "Attempt-5"},
        {name: "Attempt-6"},
        {name: "Attempt-7"},
        {name: "Attempt-8"},
        {name: "Attempt-9"},
        {name: "Attempt-10"},
        {name: "Attempt-11"},
        {name: "Attempt-12"},
        {name: "Attempt-13"},
        {name: "Attempt-14"},
        {name: "Attempt-15"},
    ])

    let userText = $state()
    let currPrompt: any = $state()

    console.log(getCurrId())

    onMount(() => {
        let test = fetch("http://localhost:5000/get-prompt/:" + String(getCurrId()))

        test.then((res) => {
            res.json().then((data) => {
                currPrompt = data[0]
                console.log(currPrompt)
            })
        })
    })


</script>


<style>

    main > aside.left {
        width: 20%;
        height: 50vh;
    }

    main > aside.left section:nth-of-type(1) {
        border: 0.15rem solid black;
        padding: 2rem;

    }

    main > aside.left section:nth-of-type(2) {
        display: flex;
        flex-direction: column;
        align-items: flex-end;

        gap: 1rem;

        margin-top: 5%;
    }

    main > aside.left section:nth-of-type(2) button {
        width: 75% !important;
        padding: 1.5rem 1rem 1.5rem 1rem;
        border: 0.25rem solid black;
        font-size: 1.5rem;
    }

    main > aside.left section:nth-of-type(2) button:nth-of-type(1) {
        background-color: #3FE529;
        transition: all;
        transition-duration: 0.2s;
    }

    main > aside.left section:nth-of-type(2) button:nth-of-type(1):hover {
        background-color: #38cc25;
    }

    main > aside.left section:nth-of-type(2) button:nth-of-type(2) {
        background-color: #FF6E6E;
        transition: all;
        transition-duration: 0.2s;
    }

    main > aside.left section:nth-of-type(2) button:nth-of-type(2):hover {
         background-color: #df6161;
    }

    main > aside.left section:nth-of-type(2) button:nth-of-type(3) {
        background-color: #ECD06F;
        transition: all;
        transition-duration: 0.2s;
    }

    main > aside.left section:nth-of-type(2) button:nth-of-type(3):hover {
        background-color: #d1b962;
    }



    main {
        padding: 2rem;
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        /* border: 0.15rem solid black; */
        height: 80vh;
        
    }




    main > textarea {
        border: 0.15rem solid black;
        height: 100%;
        width: 45%;
        background: none;

        padding: 1.25rem;
        font-size: 1.5rem;
    }

    main > aside.right {
        /* border: 0.15rem solid black; */

        width: 10%;
        height: 85vh;

        margin-right: 0% !important;

        display: flex;
        flex-direction: column;
        align-items: flex-start;

        overflow-y: scroll;
        scrollbar-width: none;
    }
</style>


<Header></Header>
<main>
    <aside class="left">
        <section>
            <h1>{currPrompt?.prompt_name}</h1>
             <p class="prompt-iteration">Iterations: {currPrompt?.iterations}</p>
            <p class="prompt-difficulty">Difficulty: <span>{currPrompt?.prompt_difficulty}</span></p>
            <p class="prompt-date-added">Created:{currPrompt?.date_created.split("T")[0]}</p>
            <!-- <p class="last-written">Last written: DD/MM/YYYY</p> -->
        </section>
        <section class="button-group">
            <button onclick={(e) => {
                e.preventDefault()
                let tempURL = "http://localhost:5000/prompt-post"
                /**
                 * 
                 * @param {string} str_param
                 */

                function removeLineBreaks (str_param: any) {
                    return str_param.replace(/[\r\n]+/gm, "");
                }

                console.log(removeLineBreaks(userText))

               fetch (tempURL, {
                        method: "POST",
                         headers: {
                        "Content-Type": "application/json"
                        },
                        body: JSON.stringify(removeLineBreaks(userText))
                    }
                ).then((res) => res.json().then((data) => console.log(data)))
            }}>Save</button> <!-- いい天気だよ、これは。 -->
            <button>Restart</button>
            <button>Show stats</button>
        </section>
    </aside>

    <textarea name="" id="" bind:value={userText}></textarea>

    <aside class="right">
        {#each attempts as item}
            <Attempt name={item.name}></Attempt>
        {/each}
    </aside>
</main>