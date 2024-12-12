// action - state management
import { REGISTER, LOGIN, LOGOUT } from './actions';

// initial state
export const initialState = {
  isLoggedIn: false,
  isInitialized: false,
  loginLoading: false,
  loginFailed: false,
  loginError: '',
  user: null
};

// ==============================|| AUTH REDUCER ||============================== //

const auth = (state = initialState, action) => {
  switch (action.type) {
    case REGISTER: {
      const { user } = action.payload;
      return {
        ...state,
        user
      };
    }
    case LOGIN: {
      return {
        ...state,
        isLoggedIn: action.payload.isLoggedIn,
        isInitialized: action.payload.isInitialized,
        user: action.payload.user
      };
    }
    case LOGOUT: {
      return {
        ...state,
        isInitialized: action.isInitialized,
        isLoggedIn: action.isLoggedIn,
        user: null
      };
    }
    case LOGIN_FAILED: {
      const { error } = action.payload;
      return {
        ...state,
        loginFailed: true,
        loginError: error
      };
    }
    default: {
      return { ...state };
    }
  }
};

export default auth;
