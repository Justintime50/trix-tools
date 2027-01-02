# Lists available recipes
default:
    @just --list

# Installs dependencies
install:
    npm install

# Cleans installed dependencies and coverage reports
clean:
    rm -rf node_modules coverage

# Lints the project
lint:
    npm run lint
    npm run format-check

# Fixes lint and formatting issues
lint-fix:
    npm run fix
    npm run format

# Tests the project
test:
    npm run test

# Generates a test coverage report
coverage:
    npm run coverage

# Audits dependencies for known vulnerabilities
audit:
    npm audit --audit-level=high

# Publishes the package to NPM
publish:
    npm publish
