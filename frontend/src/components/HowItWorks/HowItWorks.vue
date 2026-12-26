<template>
  <section class="how-it-works">
    <!-- Intro -->
    <div class="hiw-intro">
      <span class="hiw-pill-tag">INTERACTIVE 3D WALKTHROUGH</span>
      <h2 class="hiw-title">How AI Detection Works</h2>
      <p class="hiw-subtitle">
        An interactive walkthrough of the principles behind AI detection—from raw text to classification.
      </p>
      <button type="button" class="hiw-scroll-btn" @click="scrollToStep1">
        Scroll to explore <i class="bi bi-arrow-down"></i>
      </button>
    </div>

    <!-- Full-Bleed Scroll-Driven 3D Scrollytelling Track -->
    <div ref="scrollyTrack" class="hiw-scrolly-track">
      <!-- Pinned Full-Viewport 3D Stage (NO BOX!) -->
      <div class="hiw-sticky-viewport">
        <!-- Full-Room 3D SVG Canvas -->
        <svg
          ref="stageSvg"
          viewBox="0 0 1200 680"
          preserveAspectRatio="xMidYMid slice"
          :class="['hiw-full-svg', { 'boundary-svg': isBoundaryInteractive }]"
          @pointerdown="startDrag"
          @pointermove="onDrag"
          @pointerup="stopDrag"
          @pointerleave="stopDrag"
          aria-label="Full-screen 3D AI detection visualization"
        >
          <!-- 3D Perspective Floor Grid (Steps 3 & 4) -->
          <g v-if="floorGridLines.length" :opacity="(curveReveal * 0.35).toFixed(3)">
            <line
              v-for="ln in floorGridLines"
              :key="ln.id"
              :x1="ln.x1"
              :y1="ln.y1"
              :x2="ln.x2"
              :y2="ln.y2"
              stroke="#000000"
              stroke-width="1.5"
              stroke-dasharray="5 5"
            />
          </g>

          <!-- 3D Multi-Slice Bell-Curve Surface (Steps 3 & 4) -->
          <g v-if="bellCurveSlices.length" :opacity="curveReveal.toFixed(3)">
            <g v-for="slice in bellCurveSlices" :key="slice.id">
              <path :d="slice.fillPath" :fill="slice.fill" stroke="none" />
              <path
                :d="slice.strokePath"
                fill="none"
                stroke="#000000"
                :stroke-width="slice.strokeWidth"
                :stroke-dasharray="slice.dash"
                :opacity="slice.strokeOpacity"
              />
            </g>
          </g>

          <!-- 3D Cluster Labels (Step 3) -->
          <g v-if="clusterLabelOpacity > 0.01" :opacity="clusterLabelOpacity.toFixed(3)">
            <rect
              :x="clusterLabels.humanX - 80"
              :y="clusterLabels.humanY - 22"
              width="160"
              height="32"
              rx="16"
              fill="#BAFCA2"
              stroke="#000000"
              stroke-width="2"
            />
            <text
              :x="clusterLabels.humanX"
              :y="clusterLabels.humanY - 1"
              text-anchor="middle"
              class="svg-cluster-label"
            >
              Human Cluster
            </text>

            <rect
              :x="clusterLabels.aiX - 65"
              :y="clusterLabels.aiY - 22"
              width="130"
              height="32"
              rx="16"
              fill="#69D2E7"
              stroke="#000000"
              stroke-width="2"
            />
            <text
              :x="clusterLabels.aiX"
              :y="clusterLabels.aiY - 1"
              text-anchor="middle"
              class="svg-cluster-label"
            >
              AI Cluster
            </text>
          </g>

          <!-- 110 True 3D Z-Sorted Toon Spheres spreading across the entire room -->
          <g v-for="sphere in projectedSpheres" :key="sphere.id" :opacity="sphere.opacity">
            <!-- Hard Neo-Brutalism offset shadow behind closer spheres -->
            <circle
              :cx="sphere.sx + 2.5"
              :cy="sphere.sy + 3.5"
              :r="sphere.r"
              fill="#000000"
              opacity="0.32"
            />
            <!-- Main 3D sphere body -->
            <circle
              :cx="sphere.sx"
              :cy="sphere.sy"
              :r="sphere.r"
              :fill="sphere.fill"
              stroke="#000000"
              :stroke-width="sphere.strokeWidth"
            />
            <!-- Specular 3D toon highlight dot -->
            <circle
              :cx="sphere.hiX"
              :cy="sphere.hiY"
              :r="sphere.hiR"
              fill="#FFFFFF"
              opacity="0.82"
            />
          </g>

          <!-- 3D Vertical Decision Boundary Plane (Step 4) -->
          <g v-if="boundaryPlane" class="threshold-group" :opacity="boundaryReveal.toFixed(3)">
            <polygon
              :points="boundaryPlane.polygon"
              fill="rgba(163, 136, 238, 0.34)"
              stroke="#000000"
              stroke-width="2"
              stroke-dasharray="6 4"
            />
            <line
              :x1="boundaryPlane.handleX"
              :y1="boundaryPlane.handleY + 14"
              :x2="boundaryPlane.lineBotX"
              :y2="boundaryPlane.lineBotY"
              stroke="#A388EE"
              stroke-width="5"
            />
            <line
              :x1="boundaryPlane.handleX"
              :y1="boundaryPlane.handleY + 14"
              :x2="boundaryPlane.lineBotX"
              :y2="boundaryPlane.lineBotY"
              stroke="#000000"
              stroke-width="1.5"
              stroke-dasharray="4 3"
            />
            <circle
              :cx="boundaryPlane.handleX"
              :cy="boundaryPlane.handleY"
              r="14"
              fill="#A388EE"
              stroke="#000000"
              stroke-width="2.5"
            />
            <circle
              :cx="boundaryPlane.handleX - 4"
              :cy="boundaryPlane.handleY - 4"
              r="3.5"
              fill="#FFFFFF"
              opacity="0.85"
            />
          </g>
        </svg>

        <!-- Step 1 Floating Snippet Bubbles across the open room -->
        <div
          v-if="snippetOpacity > 0.01"
          class="snippets-layer"
          :style="{
            opacity: snippetOpacity.toFixed(3),
            transform: `scale(${(0.92 + snippetOpacity * 0.08).toFixed(3)})`,
          }"
        >
          <div
            v-for="snippet in snippets"
            :key="snippet.id"
            :class="['snippet-bubble', snippet.type]"
            :style="{ left: snippet.left, top: snippet.top }"
          >
            {{ snippet.text }}
          </div>
        </div>

        <!-- Left Floating Progress Rail -->
        <nav class="hiw-step-rail" aria-label="Walkthrough steps">
          <button
            v-for="step in navSteps"
            :key="step.id"
            type="button"
            :class="['rail-item', { active: activeStepIndex === step.id }]"
            @click="scrollToStep(step.id)"
          >
            <span class="rail-dot"></span>
            <span class="rail-label">{{ step.label }}</span>
          </button>
        </nav>

        <!-- Step 2: Inside One Sample Overlay (floats in open 3D space) -->
        <div
          v-if="sampleCardOpacity > 0.01"
          class="sample-inspector-overlay"
          :style="{
            opacity: sampleCardOpacity.toFixed(3),
            transform: `translate(-50%, -50%) scale(${sampleCardScale.toFixed(3)})`,
            pointerEvents: sampleCardOpacity > 0.5 ? 'auto' : 'none',
          }"
        >
          <div class="sample-block">
            <span class="sample-label">SAMPLE TEXT</span>
            <p class="sample-sentence">
              It's oke to be sad sometimes, feel this way.
            </p>
          </div>

          <div
            class="sample-block"
            :style="{
              opacity: sampleSignalsReveal.toFixed(3),
              transform: `translateY(${((1 - sampleSignalsReveal) * 14).toFixed(1)}px)`,
            }"
          >
            <span class="sample-label">WRITING STYLE SIGNALS</span>
            <div class="token-list">
              <span class="token-pill t-lime">Vocab: 1.00</span>
              <span class="token-pill t-peach">Avg Sent: 9w</span>
              <span class="token-pill t-pink">Rhythm: 0.48</span>
              <span class="token-pill t-yellow">Punct: 3</span>
              <span class="token-pill t-sky">Phrase Patterns</span>
            </div>
          </div>

          <div
            class="sample-block"
            :style="{
              opacity: sampleSignalsReveal.toFixed(3),
            }"
          >
            <span class="sample-label">TOKENIZED TEXT</span>
            <div class="token-list">
              <span
                v-for="(tok, idx) in sampleTokens"
                :key="idx"
                :class="['token-pill', idx % 3 === 0 ? 't-purple' : idx % 3 === 1 ? 't-sky' : 't-yellow']"
                :style="tokenVisibleStyle(idx)"
              >
                {{ tok }}
              </span>
            </div>
          </div>

          <div
            class="sample-block"
            :style="{
              opacity: sampleVectorReveal.toFixed(3),
              transform: `translateY(${((1 - sampleVectorReveal) * 14).toFixed(1)}px)`,
            }"
          >
            <span class="sample-label">DETECTION FEATURE VECTOR</span>
            <p class="sample-desc">
              Writing style signals and token-level flow patterns are combined into one compact numerical profile.
            </p>
            <div class="vector-box">
              [ style: -1.42, flow: 3.75, variety: 42.6, rhythm: 1.84, variance: 0.61, peak: 5.18 ]
            </div>
          </div>
        </div>

        <!-- Step 4: Card-less Floating 3D HUD beneath the lifted 3D scene -->
        <div
          v-if="panelReveal > 0.01"
          class="boundary-panel"
          :style="panelHudStyle"
        >
          <div class="side-indicators">
            <span class="side-tag human"><span class="legend-dot human"></span> Human side</span>
            <span class="side-divider">|</span>
            <span class="side-tag ai">AI side <span class="legend-dot ai"></span></span>
          </div>

          <div class="accuracy-display">
            <span class="accuracy-num">{{ metrics.accuracy }}%</span>
            <span class="accuracy-label">accuracy</span>
            <span class="threshold-badge">Threshold: {{ (threshold / 100).toFixed(2) }}</span>
          </div>

          <div class="rate-grid">
            <div class="rate-card fp">
              <span class="rate-title">False Positive Rate</span>
              <span class="rate-value">{{ metrics.fpr }}%</span>
            </div>
            <div class="rate-card fn">
              <span class="rate-title">False Negative Rate</span>
              <span class="rate-value">{{ metrics.fnr }}%</span>
            </div>
          </div>

          <div class="slider-wrap">
            <input
              v-model.number="threshold"
              type="range"
              min="15"
              max="85"
              step="0.5"
              class="nb-slider"
              aria-label="Decision boundary threshold"
            />
            <p class="slider-hint">
              Drag the purple 3D plane (or use the slider) to explore the tradeoff between false positives and false negatives.
            </p>
          </div>
        </div>
      </div>

      <!-- Scrolling Story Cards (Right Column over the full-screen 3D room) -->
      <div class="hiw-chapters-overlay">
        <!-- STEP 1 Card -->
        <div ref="chapter0" class="hiw-chapter-slot">
          <div class="hiw-info-card">
            <span class="step-badge">STEP 1</span>
            <h3>The Raw Data</h3>
            <p>
              Each floating 3D sphere represents a piece of writing—an essay, a paragraph, a response.
              Some were written by students. Others were generated by AI.
            </p>
            <div class="legend-row">
              <span class="legend-pill human">
                <span class="legend-dot human"></span> Human-written
              </span>
              <span class="legend-pill ai">
                <span class="legend-dot ai"></span> AI-generated
              </span>
            </div>
            <p class="hiw-muted">
              Right now, they're mixed together across 3D space with no obvious pattern.
              AiDetector needs to discover what separates human and AI writing under the surface.
            </p>
          </div>
        </div>

        <!-- STEP 2 Card -->
        <div ref="chapter1" class="hiw-chapter-slot">
          <div class="hiw-info-card">
            <span class="step-badge">STEP 2</span>
            <h3>Inside One Sample</h3>
            <p>
              Let's zoom into one sample and see how our <strong>AI Detection Engine</strong> analyzes it.
            </p>
            <p class="hiw-muted">
              First, the system analyzes <em>writing style signals</em> (sentence length, vocabulary diversity, punctuation, and natural rhythm) to capture unique human habits.
            </p>
            <p class="hiw-muted">
              Next, the text is broken into smaller pieces called <em>tokens</em> to measure how predictable each word choice is—turning the whole essay into a compact numerical signature.
            </p>
            <div class="callout-box">
              <h4>Style &amp; Predictability</h4>
              <p>
                Human writing tends to have uneven sentence lengths and unexpected word choices, while AI writing is more uniform and statistically predictable.
              </p>
            </div>
          </div>
        </div>

        <!-- STEP 3 Card -->
        <div ref="chapter2" class="hiw-chapter-slot">
          <div class="hiw-info-card">
            <span class="step-badge">STEP 3</span>
            <h3>Distributions</h3>
            <p>
              When the engine runs every sample and converts each one into a list of numbers,
              a pattern appears: texts with similar writing styles cluster together in 3D space.
            </p>
            <p class="hiw-muted">
              Most samples cluster near the center of their group, with fewer toward the edges.
              This creates a bell-curve surface called a <em>distribution</em>.
            </p>
            <p class="hiw-muted">
              The two distributions overlap in the middle—some human writing produces numbers
              that look like AI output, and vice versa. That overlap is what makes detection hard.
            </p>
          </div>
        </div>

        <!-- STEP 4 Card -->
        <div ref="chapter3" class="hiw-chapter-slot">
          <div class="hiw-info-card">
            <span class="step-badge">STEP 4</span>
            <h3>The Decision Boundary</h3>
            <p>
              The engine places a 3D dividing plane between the two groups. Everything on one side
              is classified as human; everything on the other as AI.
            </p>
            <p class="hiw-highlight">
              Drag the purple 3D handle left or right to move the threshold. Watch what happens to the red spheres.
            </p>
            <p class="hiw-muted">
              Spheres that turn <strong class="red-word">red</strong> are errors; samples on the wrong side of the boundary.
            </p>
            <p class="hiw-muted">
              This is the core tradeoff. A good detector prioritizes minimizing false positives;
              it is more important that a student is not wrongly flagged than that every AI text is caught.
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script src="./HowItWorks.js"></script>
<style scoped src="./HowItWorks.css"></style>
