<script>
  import { page } from "$app/stores";
  import PageLayout from "$lib/components/layout/PageLayout.svelte";
  import { DisplayMascot } from "$lib/components/mascot";
  import { theme } from "$lib";

  $: status = $page.status || 404;
  $: is404 = status === 404;
  $: message = is404
    ? "This page got flushed. Nothing left at this address."
    : ($page.error?.message ?? "Pipe jammed for a second. Fresh flush ready.");
</script>

<svelte:head>
  <title>{is404 ? "Page flushed" : "Pipe jammed"} — metaflush</title>
  <meta name="robots" content="noindex, nofollow" />
</svelte:head>

<PageLayout title="metaflush — page not found">
  <div class="flex w-full flex-col items-center gap-6 text-center">
    <div class="h-40 w-40 sm:h-44 sm:w-44" aria-hidden="true">
      <DisplayMascot character="toiletroll" theme={$theme} size="100%" />
    </div>

    <div class="space-y-2">
      <h1 class="text-3xl font-black text-[#1e1714]">{status}</h1>
      <p class="text-sm font-semibold text-[#4a3f3a]">{message}</p>
    </div>

    <a
      href="/"
      class="inline-flex min-h-[44px] items-center justify-center rounded-xl border-2 border-[#1e1714] bg-white px-5 py-2 text-sm font-black text-[#1e1714] shadow-[3px_3px_0px_0px_#1e1714] transition-transform hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_0px_#1e1714]"
    >
      Back to metaflush
    </a>
  </div>
</PageLayout>
