const state = {
  sidebarCollapsed: false
}

const mutations = {
  TOGGLE_SIDEBAR(state) {
    state.sidebarCollapsed = !state.sidebarCollapsed
  },
  SET_SIDEBAR(state, collapsed) {
    state.sidebarCollapsed = collapsed
  }
}

export default {
  namespaced: true,
  state,
  mutations
}
