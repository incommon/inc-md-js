/**
 * A helper script that inserts a list of entities into the DOM
 *
 * @see http://enterprisejquery.com/2010/10/how-good-c-habits-can-encourage-bad-javascript-habits-part-1/
 *
 * Requires:
 *   SAMLEntity.js
 *   jquery.utils.js
 */
(function ($) {
	"use strict";

	/**
	 * Insert a list of entities into the DOM at the given ID selector
	 * (which is assumed to correspond to an HTML table). Only entities
	 * that possess an entity attribute with the given name are listed.
	 * By default, each entity in the list is rendered as a standard
	 * entity link. If the method is called with make_link explicitly
	 * set to false (actually, anything but true), a list of text entities
	 * (no links) will be inserted instead.
	 *
	 * Returns an associative array of entity counts, one element in the 
	 * array for each unique value of the entity attribute. The key of 
	 * the associative array is an entity attribute value while the value
	 * of the associative array is the number of entities possessing that
	 * entity attribute.
	 *
	 * TODO: make the third argument optional
	 */
	$.insertEntitiesIntoDOM = function (entities, id_selector, entity_attr_name, make_link) {
		var i, j, k, entity, displayName, attributes, entity_attr_vals;
		var first_col, second_col, basename;
		var num_entities = new Object;

		// dynamically build the list of entities
		for (i = 0; i < entities.length; i += 1) {
			entity = new SAMLEntity(entities[i]);

			// iterate over the entity attributes for this entity
			attributes = entity.getEntityAttributes();
			for (j = 0; j < attributes.length; j += 1) {

				// process the named entity attribute only
				if (attributes[j].Name === entity_attr_name) {
					displayName = entity.getDefaultDisplayName();

					// iterate over the values of this entity attribute
					entity_attr_vals = attributes[j].AttributeValues;
					for (k = 0; k < entity_attr_vals.length; k += 1) {

						// the content of the first column is the display name of 
						// the entity, which is an entity link by default
						if (typeof make_link === 'undefined' || make_link === true) {
							first_col = $('<span/>').html(
								$('<a/>').attr({
									'href': entity.getEntityInfoURL(),
									'class': 'entity_link'
								}).text(displayName)
							).addClass('space-right');
						} else {
							first_col = $('<span/>').text(
								displayName
							).addClass('space-right');
						}

						// the content of the second column is the basename of the 
						// entity attribute value
						basename = utils.getBasenameFromURL(entity_attr_vals[k]);
						second_col = $('<span/>').text(
							basename
						).addClass('space-right')
						
						// For now, at least, skip the registered-by-incommon entity attribute.
						//
						// The rest of this block is a hack. This code sets a background color 
						// on the second column for certain entity category values, namely, 
						// the R&S entity attribute values. A better way to do this 
						// is to use styles but I can't get it to work.
						//
						// Even worse, this hack is replicated in all-entity-categories.js
						var table_cell = $('<td/>').html(second_col);
						if (entity_attr_vals[k] === 'http://id.incommon.org/category/registered-by-incommon') {
							continue
						} else if (entity_attr_vals[k] === 'http://refeds.org/category/research-and-scholarship') {
							//table_cell.css('background-color', '#90EE90');  // LightGreen
							table_cell.css('background-color', '#98FB98');  // PaleGreen
						} else if (entity_attr_vals[k] === 'http://id.incommon.org/category/research-and-scholarship') {
							if (entity_attr_name === 'http://macedir.org/entity-category') {
								continue
							}
							//table_cell.css('background-color', '#FFB6C1');  // LightPink
							table_cell.css('background-color', '#FFF0F5');  // LavenderBlush
						}
						
						// add a new row to the table
						$('<tr/>')
							.append($('<td/>').html(first_col))
							.append(table_cell)
							.appendTo(id_selector);

						// count the entity attribute values
						if (typeof num_entities[entity_attr_vals[k]] === 'undefined') {
							num_entities[entity_attr_vals[k]] = 0;
						}
						num_entities[entity_attr_vals[k]] += 1;
					}
				}
			}
		}

		return num_entities;
	};

}(jQuery));
