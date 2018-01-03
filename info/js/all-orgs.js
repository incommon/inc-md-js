/**
 * InCommon Federation Organizations.
 *
 * Displays an alphabetized list of organization links.
 * Each link requests an organization info page.
 *
 */

// helps prevent a "flash of unstyled content"
$('html').addClass('js');

$(document).ready(function () {
	"use strict";

	$('#page-content').hide().ajaxStop(
		function () { $(this).show(); }
	);
	$("#loading").ajaxStart(function () {
		// the image is 31x31 pixels
		var x = Math.round((document.body.clientWidth - 31) / 2);
		$(this).css('left', x);
		$(this).show();
	}).ajaxStop(function () { $(this).hide(); });

	// handle successful ajax call for all entity metadata
	var handleDone = function (entities) {
		var i, entity, orgName;
		var orgs = [];

		// dynamically build a list of organization objects
		for (i = 0; i < entities.length; i += 1) {
			entity = new SAMLEntity(entities[i]);

			// adding an org to the list is a one-time operation
			orgName = entity.getOrganizationName();
			if (!(orgs[orgName] instanceof Object)) {
				orgs[orgName] = {};
				orgs[orgName].idps = [];
				orgs[orgName].sps = [];
			}

			// carry along the entity
			if (entity.isIdP()) { orgs[orgName].idps.push(entity); }
			if (entity.isSP()) { orgs[orgName].sps.push(entity); }
		}

		// insert the metadata
		$.insertListAllOrgs(orgs);
	};

	// handle failed ajax call for all entity metadata
	var handleFail = function () {
		$.displayErrorMsg("Unable to retrieve all entity metadata");
	};

	$.getJSONMetadata4AllEntities(handleDone, handleFail);

});
