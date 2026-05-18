import next from "eslint-config-next";
import eslintConfigPrettier from "eslint-config-prettier";

const config = [...next, eslintConfigPrettier];

export default config;
