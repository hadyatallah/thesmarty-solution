import {OAuth2Client} from 'google-auth-library';
import {makeHandler} from '../lib/tssCommandCentre.mjs';
import {makeResearchHandler,dispatchCommandCentre} from '../lib/tssResearchViews.mjs';
const verifyToken=token=>new OAuth2Client().getTokenInfo(token);
const overview=makeHandler({verifyToken});
const research=makeResearchHandler({verifyToken});
export default dispatchCommandCentre(overview,research);
