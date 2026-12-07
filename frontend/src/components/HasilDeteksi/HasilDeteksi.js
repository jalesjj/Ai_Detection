export default {
  name: 'HasilDeteksi',
  props: { hasil: Object },
  data() {
    return {
      widthHuman: 50,
      widthAi: 50,
    }
  },
  watch: {
    hasil: {
      immediate: true,
      handler(val) {
        if (!val) return
        this.widthHuman = 50
        this.widthAi = 50
        setTimeout(() => {
          this.widthHuman = val.detail.prob_human
          this.widthAi = val.detail.prob_ai
        }, 40)
      }
    }
  }
}
