<script setup lang="ts">
import {ref, onMounted, onUnmounted} from "vue";
import { GameEngine } from "./game/GameEngine.ts";
import { perEnvironmentPlugin } from "vite";

  const gameContainer = ref<HTMLElement | null>(null);
  let engine: GameEngine | null = null;

  onMounted(() => {
    if (gameContainer.value) {
      engine = new GameEngine(gameContainer.value);
    }
  });

  onUnmounted(()=>{
    engine?.dispose();
      engine = null;
  })
</script>

  <template>
    <div class="game-wrapper">
      <div ref="gameContainer" class="canvas-container"></div>

      <!-- Vue HUD Overlay -->
      <div class="hud">
      </div>
    </div>
  </template>
