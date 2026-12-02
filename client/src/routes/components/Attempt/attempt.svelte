<script>
    let { name } = $props()
</script>


<style>
    section {
        border: 0.15rem solid black;
        width: 95%;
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

<section>
    <p>{name}</p>
    <p>DD/MM/YYYY</p>
</section>