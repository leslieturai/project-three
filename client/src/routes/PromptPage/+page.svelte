<script lang="ts">

    import { onMount } from "svelte";
    import Attempt from "../components/Attempt/attempt.svelte";
    import Header from "../components/Header/header.svelte";

    import { appendIteration, findIteration, getAttempts, getCurrId, getCurrIterId, getIterContent, Iterations, setAttempts, setCurrIterId } from "../state/state.svelte";

    let userText = $state() // Why does making this state typeless fix the rendering issue?
    let currPrompt: any = $state()
    let currAttempts: any = $state()
    let iterId = $state(getCurrIterId())
    let currContent = $state("")

    console.log(getCurrId())

    onMount(() => {
        let test = fetch("http://localhost:5000/get-prompt/:" + String(getCurrId()))
        let test2 = fetch("http://localhost:5000/get-iterations/:" + String(getCurrId()))

        test.then((res) => {
            res.json().then((data) => {
                currPrompt = data[0]
                console.log(currPrompt)
            })
        })

        test2.then((res) => {
            res.json().then((data) => {
                console.log(data)
                setAttempts(data)
                currAttempts = getAttempts()
            })
        })
    })


    function showIterId (clickedId: number) {
        setCurrIterId(clickedId)
        let tempId = getCurrIterId()
        console.log("Current iteration is: " + tempId)
        let tempArray = getIterContent()
        console.log(tempArray)
        currContent = getIterContent()
    }

    function loadTempiteration () {
        // Create new, temp iteration
        let tempIteration = new Iterations
        tempIteration.content = userText
        tempIteration.date_created = new Date()
        tempIteration.iter_id = -2
        tempIteration.prompt_id = getCurrId()

        console.log(tempIteration)
        // Clear relevant, used states
        setCurrIterId(-1)
        currContent = tempIteration.content // Can this really clear it?

        appendIteration(tempIteration)
        currAttempts = getAttempts() // Refresh iterations list


    }

    function getStats() {
        let tempUrl = "http://localhost:5000/get-stats/:" + getCurrIterId()

        fetch(tempUrl).then((res) => {
            res.json().then((data) => {
                console.log(data)
            })
        })
    }

    function saveNewIteration () {
        // Send to server
        // Save iteration
        // Refresh

        let tempURL = "http://localhost:5000/iter-post"

        console.log(userText)

        fetch(tempURL, {
            method: "POST",
            headers: {
                "Content-type": "application/json"
            },
            body: JSON.stringify({prompt_id: findIteration(-2)[0].prompt_id, content: userText})
            }
        ).then((res) => res.json().then((data) => {console.log(data)}))
    }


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
               saveNewIteration ()
            }}>Save</button> <!-- いい天気だよ、これは。 -->
            <button onclick={(e) => loadTempiteration()}>New Iteration</button>
            <button onclick={(e) => {
                e.preventDefault()
                getStats()
            }}>Show stats</button>
        </section>
    </aside>

    <textarea name="" id="" bind:value={userText} contenteditable="true" bind:innerHTML={currContent}>
       
    </textarea>

    <aside class="right">
        {#each currAttempts as item, i}
            <!-- iter_num, iter_id, date_created, prompt_id, content -->
            <Attempt 
                iter_num={i}
                iter_id={item.iter_id}
                date_created={item.date_created}
                prompt_id={item.prompt_id}
                content={item.conent}
                clickHandler={showIterId}
            ></Attempt>
            {/each}
    </aside>
</main>