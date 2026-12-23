import { login as loginApi, logout as logoutApi, getProfile } from "@/api/auth";
import { encryptText, clearPublicKey } from "@/utils/rsa";
import {
  getToken,
  setToken,
  removeToken,
  getStoredUser,
  setStoredUser,
  clearAuth,
} from "@/utils/auth";

const storedUser = getStoredUser();

const state = {
  token: getToken(),
  userInfo: storedUser || null,
  permissions: (storedUser && storedUser.permissions) || [],
};

const getters = {
  isLoggedIn: (state) => Boolean(state.token),
  userInfo: (state) => state.userInfo,
  permissions: (state) => state.permissions,
  roleCode: (state) =>
    state.userInfo && state.userInfo.role ? state.userInfo.role.code : "",
  displayName: (state) =>
    (state.userInfo && (state.userInfo.name || state.userInfo.username)) ||
    "用户",
  hasPermission: (state) => (code) => {
    if (!code) return true;
    if (
      state.userInfo &&
      state.userInfo.role &&
      state.userInfo.role.code === "super_admin"
    ) {
      return true;
    }
    return state.permissions.includes(code);
  },
};
// 同步代码
const mutations = {
  SET_TOKEN(state, token) {
    state.token = token;
  },
  SET_USER(state, user) {
    state.userInfo = user;
    state.permissions = (user && user.permissions) || [];
  },
  RESET(state) {
    state.token = "";
    state.userInfo = null;
    state.permissions = [];
  },
};
//异步代码
const actions = {
  async login({ commit }, { username, password }) {
    // 密码使用 RSA 公钥加密后再传输
    const encryptedPassword = await encryptText(password);
    const data = await loginApi({ username, password: encryptedPassword });
    setToken(data.token);
    setStoredUser(data.user);
    commit("SET_TOKEN", data.token);
    commit("SET_USER", data.user);
    return data;
  },

  async fetchProfile({ commit }) {
    const data = await getProfile();
    setStoredUser(data.user);
    commit("SET_TOKEN", getToken());
    commit("SET_USER", data.user);
    return data.user;
  },

  async logout({ commit }) {
    try {
      await logoutApi();
    } catch (err) {
      // 忽略注销接口异常，本地凭证仍需清除
    }
    clearAuth();
    removeToken();
    clearPublicKey();
    commit("RESET");
  },

  resetState({ commit }) {
    clearAuth();
    removeToken();
    commit("RESET");
  },
};

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions,
};
