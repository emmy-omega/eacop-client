export const LOGIN = '@auth/LOGIN';
export const LOGOUT = '@auth/LOGOUT';
export const INITIALIZED = '@auth/INITIALIZED';

const initialState = {
  isLoggedIn: false,
  isInitialized: false,
  user: null
};

export default function authReducer(state = initialState, { type, payload }) {
  switch (type) {
    case INITIALIZED:
      return {
        ...state,
        isInitialized: true
      };

    case LOGIN:
      return {
        ...state,
        isLoggedIn: true,
        isInitialized: true,
        user: payload.user
      };

    case LOGOUT:
      return {
        ...initialState,
        isInitialized: true
      };

    default:
      return state;
  }
}