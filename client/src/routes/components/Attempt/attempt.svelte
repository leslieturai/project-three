<script>
    let { iter_num, iter_id, date_created, prompt_id, content, clickHandler } = $props()
</script>


<style>
    section {
        border: 0.15rem solid black;
        width: 95%;
        cursor: pointer;
    }

    section p {
        padding: 0.25rem;
    }

    section p:nth-of-type(2) {
        font-style: italic;
        margin-left: 10%;
        margin-top: -10%;
    }
</style>

<section onclick={() => clickHandler(iter_id)}>
    <p>Attempt #{iter_num + 1}</p>
    <p>{date_created}</p>
</section>