<script>
    import "./app.css"

    import Header from "./components/Header/header.svelte";
    import Prompts from "./components/Prompts/prompts.svelte";
</script>

<Header></Header>
<Prompts></Prompts>
<!-- Prompts need to be retrieved here, as THIS is the dashboard. Just pass the state down! --> 