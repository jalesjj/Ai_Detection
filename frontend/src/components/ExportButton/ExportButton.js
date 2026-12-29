import { exportToCsv, exportToPdf } from '../../utils/exporter'

export default {
  name: 'ExportButton',
  props: {
    entries: {
      type: Array,
      default: () => [],
    },
    label: {
      type: String,
      default: 'Export',
    },
  },
  data() {
    return {
      isOpen: false,
    }
  },
  mounted() {
    document.addEventListener('click', this.onOutsideClick)
  },
  beforeUnmount() {
    document.removeEventListener('click', this.onOutsideClick)
  },
  methods: {
    toggleOpen() {
      this.isOpen = !this.isOpen
    },
    onOutsideClick(e) {
      if (this.isOpen && this.$refs.root && !this.$refs.root.contains(e.target)) {
        this.isOpen = false
      }
    },
    handleExportPdf() {
      exportToPdf(this.entries)
      this.isOpen = false
    },
    handleExportCsv() {
      exportToCsv(this.entries)
      this.isOpen = false
    },
  },
}
