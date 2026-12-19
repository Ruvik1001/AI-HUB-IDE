import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const checkout = process.argv[2];
const generatorPath = join(checkout, "build", "linux", "dependencies-generator.ts");
let generator = readFileSync(generatorPath, "utf8").replace(/\r\n/g, "\n");

function replaceUpstreamCode(original, replacement) {
  if (generator.includes(replacement)) return;
  if (!generator.includes(original)) {
    throw new Error(`Review the Linux packaging patch for ${generatorPath}: ${original}`);
  }
  generator = generator.replace(original, replacement);
}

// The upstream release pipeline adds the Rust CLI in a separate step. This
// desktop build has no Rust CLI, so derive dependencies from the shipped files.
replaceUpstreamCode(
  "\t// Add the tunnel binary.\n\tfiles.push(path.join(buildDir, 'bin', product.tunnelApplicationName));",
  "\t// Include the tunnel binary only in products that ship it.\n" +
    "\tif (product.tunnelApplicationName) {\n" +
    "\t\tfiles.push(path.join(buildDir, 'bin', product.tunnelApplicationName));\n" +
    "\t}",
);

// A build without the tunnel can drop dependencies from the upstream list.
// Require review if any new dependency appears and retain the full check for
// builds that include the tunnel.
replaceUpstreamCode(
  "\tif (JSON.stringify(sortedDependencies) !== JSON.stringify(referenceGeneratedDeps)) {",
  "\tconst hasNewDependencies = sortedDependencies.some(dependency => !referenceGeneratedDeps.includes(dependency));\n" +
    "\tconst hasMissingDependencies = sortedDependencies.length < referenceGeneratedDeps.length;\n" +
    "\tif (hasNewDependencies || (product.tunnelApplicationName && hasMissingDependencies)) {",
);

const productPath = join(checkout, "product.json");
const product = JSON.parse(readFileSync(productPath, "utf8"));
delete product.tunnelApplicationName;

writeFileSync(generatorPath, generator);
writeFileSync(productPath, JSON.stringify(product, null, 2) + "\n");
console.log("Prepared Code-OSS Linux packaging for the desktop payload");
