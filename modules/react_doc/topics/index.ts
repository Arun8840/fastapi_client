import type { DocTopic } from "../types";
import authSecurity from "./auth-security";
import clientComponents from "./client-components";
import codingChallenges from "./coding-challenges";
import comparison from "./comparison";
import dataFetching from "./data-fetching";
import deploymentConfig from "./deployment-config";
import formsTesting from "./forms-testing";
import fundamentals from "./fundamentals";
import hoc from "./hoc";
import hooks from "./hooks";
import intro from "./intro";
import navigation from "./navigation";
import performance from "./performance";
import prosCons from "./pros-cons";
import reactAdvanced from "./react-advanced";
import rendering from "./rendering";
import routeHandlersMiddleware from "./route-handlers-middleware";
import routing from "./routing";
import seoOptimization from "./seo-optimization";
import serverComponents from "./server-components";
import stateManagement from "./state-management";
import typescriptTopic from "./typescript";

export const topics: DocTopic[] = [
  intro,
  comparison,
  prosCons,
  fundamentals,
  hooks,
  hoc,
  stateManagement,
  performance,
  reactAdvanced,
  formsTesting,
  serverComponents,
  clientComponents,
  routing,
  navigation,
  rendering,
  dataFetching,
  routeHandlersMiddleware,
  authSecurity,
  seoOptimization,
  deploymentConfig,
  typescriptTopic,
  codingChallenges,
];
