<template>
  <div>
    <div class="page-header">
      <h1>Available Models</h1>
      <span class="badge">Admin Only</span>
    </div>

    <div v-if="loading" class="card">Loading models...</div>
    <div v-else-if="error" class="error-box">{{ error }}</div>

    <div v-else class="models-grid">
      <div v-for="m in models" :key="m.id" :class="['card', 'model-card', { inactive: m.status !== 'Active' }]">
        <div class="model-top">
          <span class="model-tag">{{ m.tag }}</span>
          <span :class="['status-badge', m.status === 'Active' ? 'active' : 'pending']">
            {{ m.status }}
          </span>
        </div>
        <h3 class="model-name">{{ m.name }}</h3>

        <div v-if="m.available_versions && m.available_versions.length" class="version-selector">
          <label :for="`version-${m.id}`"><strong>Version:</strong></label>
          <select
            :id="`version-${m.id}`"
            :value="m.active_version"
            :disabled="switching"
            @change="selectVersion($event.target.value)"
          >
            <option v-for="v in m.available_versions" :key="v.version" :value="v.version">
              {{ v.version }} (Accuracy: {{ v.accuracy }})
            </option>
          </select>
        </div>

        <div class="model-details">
          <p><strong>Accuracy:</strong> {{ m.accuracy || '-' }}</p>
          <p><strong>Features:</strong> {{ m.features_count }}</p>
          <p><strong>Threshold:</strong> {{ m.threshold !== null ? m.threshold : '-' }}</p>
        </div>

        <p v-if="m.id === 1 && statusMessage" class="status-message">{{ statusMessage }}</p>
      </div>
    </div>
  </div>
</template>

<script src="./AdminModels.js"></script>
<style scoped src="./AdminModels.css"></style>
