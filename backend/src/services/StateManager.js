import logger from '../utils/logger.js';

class StateManager {
  constructor() {
    this.states = new Map(); // key: phone, value: { state, data }
  }

  /**
   * Get current state for a phone number
   * @param {string} phone 
   */
  getState(phone) {
    if (!this.states.has(phone)) {
      this.states.set(phone, { state: 'IDLE', data: {} });
    }
    return this.states.get(phone);
  }

  /**
   * Set state for a phone number
   * @param {string} phone 
   * @param {string} state 
   * @param {Object} data 
   */
  setState(phone, state, data = {}) {
    const currentState = this.getState(phone);
    this.states.set(phone, { 
      state, 
      data: { ...currentState.data, ...data } 
    });
    logger.info(`State updated for ${phone}: ${state}`);
  }

  /**
   * Clear state
   * @param {string} phone 
   */
  clearState(phone) {
    this.states.delete(phone);
    logger.info(`State cleared for ${phone}`);
  }
}

export default new StateManager();
