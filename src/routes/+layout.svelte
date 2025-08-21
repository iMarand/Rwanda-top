<script>
	import Header from "./Header.svelte";
	import Aside from "./Aside.svelte";
	import "../app.css";
	import { page } from "$app/state";
	import { CROSSDATA as shared } from '$lib/shared';

	let { children } = $props();


	$shared = page.data;
	console.log($shared);


</script>

<div class="app">
	<Header />

	<section class="flex">
		<main class="flex p-5 ml-5">
			<Aside />
		</main>
		<main class="w-full p-6">
			{#key page.params}
				{@render children()}
			{/key}
		</main>
	</section>
</div>
