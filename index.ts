async function getGif(ctx: CommandContext, reaction: string) {
  const res = await ctx.fetch(`https://api.otakugifs.xyz/gif?reaction=${reaction}&format=gif`);
  return (await res.json()) as { url: string };
} 

async function sendTargetedInteraction(
  ctx: CommandContext,
  reaction: string,
  action: string,
  sender: UserRef,
  target: UserRef,
) {
  const calypsoId = await ctx.storage.get("calypso_id");
  let prefix: string = "";
  if (calypsoId !== undefined) {
    prefix = calypsoId === target ? "$ " : "";
  }

  const gif = await getGif(ctx, reaction);
  await ctx.replyImage(gif.url, `${prefix}${sender} ${action} ${target === sender ? "themself" : target}`);
  await recordInteraction(ctx, reaction, target === ctx.self);
}

async function sendSoloInteraction(
  ctx: CommandContext,
  reaction: string,
  action: string,
  sender: UserRef
) {
  const gif = await getGif(ctx, reaction);
  await ctx.replyImage(gif.url, `${sender} ${action}`);
  await recordInteraction(ctx, reaction, false);
}

async function recordInteraction(ctx: CommandContext, reaction: string, isSelf: boolean) {
    const key = "count:" + reaction;
    const count = ((await ctx.storage.get(key)) as number ?? 0) + 1;
    await ctx.storage.set(key, count);
    ctx.metrics.gauge("interactions", count, { type: reaction, isSelf: String(isSelf), isGroup: String(ctx.isGroup) });
  }


async function printBaseError(ctx: CommandContext) {
  await ctx.replyPrivately(`Usage: ${ctx.command} [user]`)
}

async function getTarget(ctx: CommandContext) {
  if (ctx.rest.includes(EVERYONE)) {
    await ctx.replyPrivately(`This command can not be used with the All ping alias`)
    return undefined;
  }

  const target = ctx.args[0];
  if (!target) {
    await printBaseError(ctx);
    return undefined;
  } else return target;
}

export default {
  commands: {
    set_calypso_id: {
      description: "set Calypso's id to allow calypso to react to interactions",
      needsAdmin: true,
      async run(ctx: CommandContext) {
        const target:UserRef = await getTarget(ctx) as UserRef;
        if (!target) return;
        await ctx.storage.set("calypso_id", target as UserRef);
      },
    },
    repull_stats: {
      description: "sends all stored stats to prometheus export",
      needsAdmin: true,
      async run(ctx: CommandContext) {
        const prefix = "count:";
        const keys = await ctx.storage.list(prefix);
        for (const key of keys) {
          const count = (await ctx.storage.get(key)) as number ?? 0;
          ctx.metrics.gauge("interactions", count, { type: key.slice(prefix.length), isSelf: "unknown", isGroup: "unknown" });
        }
        await ctx.replyPrivately(`Sent ${keys.length} stored stats to the prometheus export`);
      },
    },
    kiss: {
      description: "kiss someone",
      usage: "[user]",
      async run(ctx: CommandContext) {
        const target = await getTarget(ctx);
        if (!target) return;
        await sendTargetedInteraction(ctx, "kiss", "kisses", ctx.sender, target);
      },
    },
    hug: {
      description: "hug someone",
      usage: "[user]",
      async run(ctx: CommandContext) {
        const target = await getTarget(ctx);
        if (!target) return;
        await sendTargetedInteraction(ctx, "hug", "hugs", ctx.sender, target);
      }
    },
    cuddle: {
      description: "cuddle with someone",
      usage: "[user]",
      async run(ctx: CommandContext) {
        const target = await getTarget(ctx);
        if (!target) return;
        await sendTargetedInteraction(ctx, "cuddle", "cuddles with", ctx.sender, target);
      }
    },
    pat: {
      description: "pat someone",
      usage: "[user]",
      async run(ctx: CommandContext) {
        const target = await getTarget(ctx);
        if (!target) return;
        await sendTargetedInteraction(ctx, "pat", "pats", ctx.sender, target);
      }
    },
    peek: {
      description: "peek someone",
      usage: "[user]",
      async run(ctx: CommandContext) {
        const target = await getTarget(ctx);
        if (!target) return;
        await sendTargetedInteraction(ctx, "peek", "peeks at", ctx.sender, target);
      }
    },
    poke: {
      description: "poke someone",
      usage: "[user]",
      async run(ctx: CommandContext) {
        const target = await getTarget(ctx);
        if (!target) return;
        await sendTargetedInteraction(ctx, "poke", "pokes", ctx.sender, target);
      }
    },
    nyah: {
      description: "nyah at someone",
      usage: "[user]",
      async run(ctx: CommandContext) {
        const target = await getTarget(ctx);
        if (!target) return;
        await sendTargetedInteraction(ctx, "nyah", "nyahs at", ctx.sender, target);
      }
    },
    bite: {
      description: "bite someone",
      usage: "[user]",
      async run(ctx: CommandContext) {
        const target = await getTarget(ctx);
        if (!target) return;
        await sendTargetedInteraction(ctx, "bite", "bites", ctx.sender, target);
      }
    },
    nom: {
      description: "nom on someone",
      usage: "[user]",
      async run(ctx: CommandContext) {
        const target = await getTarget(ctx);
        if (!target) return;
        await sendTargetedInteraction(ctx, "nom", "noms on", ctx.sender, target);
      }
    },
    nosebleed: {
      description: "show getting a nosebleed from someone",
      usage: "optional: [user]",
      async run(ctx: CommandContext) {
        if (ctx.rest.includes(EVERYONE)) {
          await ctx.replyPrivately(`This command can not be used with the All ping alias`)
          return;
        }

        const target = ctx.args[0];
        if (!target) {
          await sendSoloInteraction(ctx, "nosebleed", "is bleeding from their nose", ctx.sender);
          return
        };
        await sendTargetedInteraction(ctx, "nosebleed", "gets a nosebleed from", ctx.sender, target);
      }
    },
    lick: {
      description: "lick someone",
      usage: "[user]",
      async run(ctx: CommandContext) {
        const target = await getTarget(ctx);
        if (!target) return;
        await sendTargetedInteraction(ctx, "lick", "licks", ctx.sender, target);
      }
    },
    slap: {
      description: "slap someone",
      usage: "[user]",
      async run(ctx: CommandContext) {
        const target = await getTarget(ctx);
        if (!target) return;
        await sendTargetedInteraction(ctx, "slap", "slaps", ctx.sender, target);
      }
    },
    tickle: {
      description: "tickle someone",
      usage: "[user]",
      async run(ctx: CommandContext) {
        const target = await getTarget(ctx);
        if (!target) return;
        await sendTargetedInteraction(ctx, "tickle", "tickles", ctx.sender, target);
      }
    },
    evillaugh: {
      description: "laugh evilly",
      usage: "[user]",
      async run(ctx: CommandContext) {
        await sendSoloInteraction(ctx, "evillaugh", "laughs evilly", ctx.sender);
      }
    }
  },
} satisfies Plugin;
