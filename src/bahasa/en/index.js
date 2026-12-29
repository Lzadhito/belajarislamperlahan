import ANTARMUKA from './antarmuka.json' with { type: 'json' }
import SERVER from './server.json' with { type: 'json' }

export default { ...SERVER, ...ANTARMUKA }
