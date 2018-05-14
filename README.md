# inc-md-js
## InCommon Metadata-Driven Web Pages

This produces the web pages found at:
https://incommon.org/federation/info/all-entities.html and
https://incommon.org/federation/info/all-entities-mdq-beta.html.


The all-entities.html page depends on a JSON feed of metadata produced by:
[https://github.internet2.edu/InCommon/inc-md-json](https://github.internet2.edu/InCommon/inc-md-json).
At deploy-time, the symlink from 'metadata' needs to point to
/usr/local/pkg/metadriven/metadata on the web server, which is where the JSON
metadata files are maintained.


The all-entities-mdq-beta.html depends on a JSON feed downloaded from
[http://mdq-beta.incommon.org/global/x-entity-list](http://mdq-beta.incommon.org/global/x-entity-list).
