/**
 * DOM helper for all-orgs-inspector.js
 *
 */
(function ($) {
	"use strict";

	/**
	 * Insert a list of orgs into the DOM.
	 *
	 * @param {Object[orgDisplayName]} orgsByDisplayName An associative array of orgs indexed by orgDisplayName.
	 * @param orgsByDisplayName[orgDisplayName].orgName The OrganizationName of the org with the given DisplayName.
	 * @param orgsByDisplayName[orgDisplayName].orgURL The OrganizationURL of the org with the given DisplayName.
	 */
	$.insertListAllOrgs = function (orgsByDisplayName) {

		var orgName, orgDisplayName, orgURL;
		var orgNameData, orgDisplayNameData, orgURLData;

		for (orgDisplayName in orgsByDisplayName) {
			orgName = orgsByDisplayName[orgDisplayName].orgName;
			orgURL = orgsByDisplayName[orgDisplayName].orgURL;

			// start building up a row of org info
			orgNameData = $('<td/>').text(orgName);
			orgDisplayNameData = $('<td/>').text(orgDisplayName);
			orgURLData = $('<td/>').text(orgURL);

			if (orgsByDisplayName[orgDisplayName].mustFixOrgDisplayName) {
				orgDisplayNameData.css('background-color', 'red');
			} else if (orgName !== orgDisplayName) {
				orgDisplayNameData.css('background-color', 'green');
			}
			if (orgsByDisplayName[orgDisplayName].mustFixOrgURL) {
				orgURLData.css('background-color', 'red');
			} else if (/^https?:\/\/[^/]*$/.test(orgURL)) {
				orgURLData.css('background-color', 'yellow');
			} else if (/^https?:\/\/.*\/./.test(orgURL)) {
				orgURLData.css('background-color', 'yellow');
			}

			// insert a row of org info into the DOM
			$('<tr/>')
				.append(orgNameData)
				.append(orgDisplayNameData)
				.append(orgURLData)
				.appendTo('#list-of-orgs');
		}

		// initialize column sorting
		$('#list-of-orgs').tablesorter({
			// initial sort on the first column, order ascending
			sortList: [[0,0]]
		});
	};

}(jQuery));
